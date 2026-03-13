import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  project: string;
}

export interface ShiftState {
  startTime: string;
  endTime: string;
  totalWorkSeconds: number;
  totalBreakSeconds: number;
  isIdle: boolean;
  meetingMode: boolean;
  shiftEnded: boolean;
  manualShiftStarted: boolean;
  isHalfDay: boolean;
}

export interface HistoryEntry {
  work: number;
  break: number;
  efficiency: number;
  project: string;
}

@Injectable({
  providedIn: 'root'
})
export class FocusService {
  private state = new BehaviorSubject<ShiftState>({
    startTime: localStorage.getItem('devpulse_start') || '10:00',
    endTime: localStorage.getItem('devpulse_end') || '19:00',
    totalWorkSeconds: parseInt(localStorage.getItem('shift_work_secs') || '0'),
    totalBreakSeconds: parseInt(localStorage.getItem('shift_break_secs') || '0'),
    isIdle: false,
    meetingMode: false,
    shiftEnded: localStorage.getItem('shift_ended_today') === 'true',
    manualShiftStarted: localStorage.getItem('shift_manual_started') === 'true',
    isHalfDay: localStorage.getItem('shift_is_half_day') === 'true'
  });

  private tasks = new BehaviorSubject<Task[]>(JSON.parse(localStorage.getItem('focusflow_tasks') || '[]'));
  private history = new BehaviorSubject<Record<string, HistoryEntry>>(JSON.parse(localStorage.getItem('focusflow_history') || '{}'));
  private activeProject = new BehaviorSubject<string>(localStorage.getItem('devpulse_active_proj') || 'DevPulse-UI');

  public state$: Observable<ShiftState> = this.state.asObservable();
  public tasks$: Observable<Task[]> = this.tasks.asObservable();
  public history$: Observable<Record<string, HistoryEntry>> = this.history.asObservable();
  public activeProject$: Observable<string> = this.activeProject.asObservable();

  public availableProjects = [
    { id: 'DevPulse-UI', name: 'DevPulse-OS UI', lead: 'Prasad', tasks: 12, color: '#3b82f6' },
    { id: 'Backend-Core', name: 'Auth & API Core', lead: 'Snehal', tasks: 5, color: '#8b5cf6' },
    { id: 'Analytics-Module', name: 'Data Visualization', lead: 'Rahul', tasks: 9, color: '#14b8a6' },
    { id: 'Cloud-Infra', name: 'AWS Deployment', lead: 'Vikram', tasks: 3, color: '#f59e0b' }
  ];

  private lastActivity: number = Date.now();
  private idleThreshold: number = 30;

  constructor() {
    this.checkDailyReset();
    this.startTick();
    this.bindActivityListeners();
  }

  private checkDailyReset() {
    const today = new Date().toLocaleDateString();
    const lastReset = localStorage.getItem('focusflow_last_reset');
    if (lastReset !== today) {
      this.updateState({ 
        totalWorkSeconds: 0, 
        totalBreakSeconds: 0,
        shiftEnded: false,
        manualShiftStarted: false,
        isHalfDay: false
      });
      localStorage.setItem('shift_ended_today', 'false');
      localStorage.setItem('shift_manual_started', 'false');
      localStorage.setItem('shift_is_half_day', 'false');
      localStorage.setItem('focusflow_last_reset', today);
      this.persist();
    }
  }

  private bindActivityListeners() {
    ['mousemove', 'mousedown', 'scroll', 'keydown', 'touchstart'].forEach(evt => {
      window.addEventListener(evt, () => {
        this.lastActivity = Date.now();
        if (this.state.value.isIdle && !this.state.value.meetingMode) {
          this.updateState({ isIdle: false });
        }
      }, { passive: true });
    });
  }

  private startTick() {
    setInterval(() => {
      const now = new Date();
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const startMins = this.toMins(this.state.value.startTime);
      const endMins = this.toMins(this.state.value.endTime);

      if (this.state.value.manualShiftStarted && this.isShiftActive(currentMins, startMins, endMins) && !this.state.value.shiftEnded) {
        this.tick();
      } else if (!this.isShiftActive(currentMins, startMins, endMins)) {
        this.handleShiftEnd();
      }
    }, 1000);
  }

  private tick() {
    const diff = Math.floor((Date.now() - this.lastActivity) / 1000);
    const isIdle = !this.state.value.meetingMode && diff >= this.idleThreshold;

    const current = this.state.value;
    this.updateState({
      isIdle,
      totalWorkSeconds: isIdle ? current.totalWorkSeconds : current.totalWorkSeconds + 1,
      totalBreakSeconds: isIdle ? current.totalBreakSeconds + 1 : current.totalBreakSeconds
    });
    this.persist();
  }

  private handleShiftEnd() {
    if (localStorage.getItem('shift_ended_today') !== 'true' && this.state.value.totalWorkSeconds > 10) {
      this.logToHistory();
    }
  }

  public logToHistory() {
    const today = new Date().toLocaleDateString();
    const s = this.state.value;
    const total = s.totalWorkSeconds + s.totalBreakSeconds;
    const efficiency = total > 0 ? Math.round((s.totalWorkSeconds / total) * 100) : 0;
    
    const newHistory = { ...this.history.value };
    newHistory[today] = {
      work: s.totalWorkSeconds,
      break: s.totalBreakSeconds,
      efficiency,
      project: this.availableProjects.find(p => p.id === this.activeProject.value)?.name || 'General'
    };

    this.history.next(newHistory);
    localStorage.setItem('shift_ended_today', 'true');
    this.updateState({ shiftEnded: true });
    this.persist();
  }

  public addTask(text: string) {
    const newTasks: Task[] = [...this.tasks.value, {
      id: Date.now().toString(),
      text,
      completed: false,
      project: this.activeProject.value
    }];
    this.tasks.next(newTasks);
    this.persist();
  }

  public toggleTask(id: string) {
    const newTasks = this.tasks.value.map((t: Task) => t.id === id ? { ...t, completed: !t.completed } : t);
    this.tasks.next(newTasks);
    this.persist();
  }

  public setActiveProject(id: string) {
    this.activeProject.next(id);
    localStorage.setItem('devpulse_active_proj', id);
  }

  public updatePreferences(start: string, end: string) {
    this.updateState({ startTime: start, endTime: end });
    localStorage.setItem('devpulse_start', start);
    localStorage.setItem('devpulse_end', end);
    this.persist();
  }

  public startShiftManual() {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const startMins = this.toMins(this.state.value.startTime);
    
    // If login is more than 30 mins after shift start, it's a half day (example logic)
    // Or just "if current > start" as requested
    const isLate = currentMins > startMins;
    
    this.updateState({ 
      manualShiftStarted: true, 
      isHalfDay: isLate 
    });
    
    localStorage.setItem('shift_manual_started', 'true');
    localStorage.setItem('shift_is_half_day', isLate.toString());
    this.persist();
  }

  public resumeShift() {
    this.updateState({ shiftEnded: false, manualShiftStarted: true });
    localStorage.setItem('shift_ended_today', 'false');
    localStorage.setItem('shift_manual_started', 'true');
    this.persist();
  }

  public exportToCSV() {
    let csv = "Date,Active Seconds,Break Seconds,Efficiency,Project\n";
    const history = this.history.value;
    Object.keys(history).forEach(date => {
        const d = history[date];
        csv += `${date},${d.work},${d.break},${d.efficiency},${d.project}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `DevPulse_Record_${new Date().toLocaleDateString()}.csv`);
    a.click();
  }

  public toggleMeetingMode() {
    this.updateState({ meetingMode: !this.state.value.meetingMode });
  }

  private updateState(partial: Partial<ShiftState>) {
    this.state.next({ ...this.state.value, ...partial });
  }

  private persist() {
    const s = this.state.value;
    localStorage.setItem('shift_work_secs', s.totalWorkSeconds.toString());
    localStorage.setItem('shift_break_secs', s.totalBreakSeconds.toString());
    localStorage.setItem('focusflow_tasks', JSON.stringify(this.tasks.value));
    localStorage.setItem('focusflow_history', JSON.stringify(this.history.value));
  }

  private toMins(s: string): number {
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m;
  }

  private isShiftActive(cu: number, st: number, en: number): boolean {
    return st < en ? (cu >= st && cu < en) : (cu >= st || cu < en);
  }

  public fmtSecs(s: number): string {
    return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
  }

  public fmtSecsShort(s: number): string {
    return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  }
}
