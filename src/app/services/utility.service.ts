import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface StandupLog {
  yesterday: string;
  today: string;
  blockers: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  private standupHistory = new BehaviorSubject<StandupLog[]>(this.getInitialHistory());
  public standupHistory$: Observable<StandupLog[]> = this.standupHistory.asObservable();

  private getInitialHistory(): StandupLog[] {
    const saved = localStorage.getItem('standup_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return this.getDefaultHistory();
      }
    }
    return this.getDefaultHistory();
  }

  private getDefaultHistory(): StandupLog[] {
    return [
      { 
        yesterday: 'Implemented chat module and user auth hooks', 
        today: 'Working on Sprint Canvas visualization', 
        blockers: 'None', 
        timestamp: 'Mon, Mar 10' 
      },
      { 
        yesterday: 'Project setup and initial routing', 
        today: 'Chat UI layout and responsiveness', 
        blockers: 'Minor issues with Glassmorphism CSS', 
        timestamp: 'Sun, Mar 9' 
      }
    ];
  }

  public saveStandup(log: StandupLog) {
    const current = this.standupHistory.value;
    const updated = [log, ...current];
    this.standupHistory.next(updated);
    localStorage.setItem('standup_history', JSON.stringify(updated));
  }
}
