import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FocusService, ShiftState } from '../../services/focus.service';
import { combineLatest, map, Observable } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, AfterViewInit {
  public focusService = inject(FocusService);
  
  public state$: Observable<ShiftState> = this.focusService.state$;
  public activeProject$: Observable<string> = this.focusService.activeProject$;
  public availableProjects = this.focusService.availableProjects;
  
  public showSummary: boolean = false;

  public filteredTasks$: Observable<any[]> = combineLatest([this.focusService.tasks$, this.activeProject$]).pipe(
    map(([tasks, activeProj]: [any[], string]) => tasks.filter(t => t.project === activeProj))
  );

  public focusScore$: Observable<number> = this.state$.pipe(
    map((s: ShiftState) => {
      const total = s.totalWorkSeconds + s.totalBreakSeconds;
      return total > 0 ? Math.round((s.totalWorkSeconds / total) * 100) : 0;
    })
  );

  public progressData$: Observable<any> = this.state$.pipe(
    map((s: ShiftState) => {
      const start = this.toMins(s.startTime);
      const end = this.toMins(s.endTime);
      const now = new Date();
      const current = now.getHours() * 60 + now.getMinutes();
      
      let totalSecs: number, elapsedSecs: number;
      if (start < end) {
        totalSecs = (end - start) * 60;
        elapsedSecs = (current - start) * 60 + now.getSeconds();
      } else {
        totalSecs = ((1440 - start) + end) * 60;
        elapsedSecs = (current >= start ? (current - start) : ((1440 - start) + current)) * 60 + now.getSeconds();
      }
      
      const progress = Math.max(0, Math.min(1, elapsedSecs / totalSecs));
      const remSecs = Math.max(0, totalSecs - elapsedSecs);
      
      return {
        percentage: Math.round(progress * 100),
        offset: 628 * (1 - progress),
        remaining: `${Math.floor(remSecs / 3600)}h ${Math.floor((remSecs % 3600) / 60)}m left`
      };
    })
  );

  public newTaskText: string = '';
  public todayStr: string = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  constructor() {}

  ngOnInit() {}

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  addTask() {
    if (this.newTaskText.trim()) {
      this.focusService.addTask(this.newTaskText.trim());
      this.newTaskText = '';
    }
  }

  toggleTask(id: string) {
    this.focusService.toggleTask(id);
  }

  toggleMeeting() {
    this.focusService.toggleMeetingMode();
  }

  onProjectChange(event: any) {
    this.focusService.setActiveProject(event.target.value);
  }

  finishDay() {
    if (confirm("Are you sure you want to finish your day? This will log your current activity to Analytics.")) {
      this.focusService.logToHistory();
      this.showSummary = true;
    }
  }

  fmtTime(s: number) {
    return this.focusService.fmtSecs(s);
  }

  private toMins(s: string) {
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m;
  }
}
