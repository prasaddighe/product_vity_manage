import { Component, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UtilityService, StandupLog } from '../../services/utility.service';
import { Observable } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-standup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>Developer Standup</h2>
            <p>Sync your daily goals and log progress</p>
        </div>
    </header>

    <div class="standup-grid">
        <div class="glass-card standup-form">
            <h3>New Entry</h3>
            <div class="input-group">
                <label>Yesterday: What I achieved</label>
                <textarea [(ngModel)]="entry.yesterday" placeholder="List key contributions..."></textarea>
            </div>
            <div class="input-group">
                <label>Today: Planned goals</label>
                <textarea [(ngModel)]="entry.today" placeholder="What will you focus on?"></textarea>
            </div>
            <div class="input-group">
                <label>Blockers: Any obstacles?</label>
                <textarea [(ngModel)]="entry.blockers" placeholder="None" style="height: 80px;"></textarea>
            </div>
            
            <button class="btn btn-primary" style="width: 100%; justify-content: center;" (click)="save()">
                <i data-lucide="save"></i> Save Standup Log
            </button>
        </div>

        <div class="glass-card history-card">
            <h3 class="card-title">History Logs</h3>
            <div class="log-list">
                @for (log of (history$ | async); track log.timestamp) {
                    <div class="log-item">
                        <div class="log-head">
                            <span class="log-date">{{ log.timestamp }}</span>
                        </div>
                        <div class="log-body">
                            <p><strong>Today:</strong> {{ log.today }}</p>
                            @if (log.blockers) {
                                <p class="blocker-text"><strong>Blocker:</strong> {{ log.blockers }}</p>
                            }
                        </div>
                    </div>
                }
                @if (!(history$ | async)?.length) {
                    <p style="text-align: center; color: var(--text-secondary); margin-top: 2rem;">No logs found.</p>
                }
            </div>
        </div>
    </div>
  `
})
export class StandupComponent implements AfterViewInit {
  private utilityService = inject(UtilityService);
  public history$: Observable<StandupLog[]> = this.utilityService.standupHistory$;
  
  public entry: Partial<StandupLog> = {
    yesterday: '',
    today: '',
    blockers: ''
  };

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  save() {
    if (this.entry.today) {
        const newLog: StandupLog = {
            yesterday: this.entry.yesterday || '',
            today: this.entry.today,
            blockers: this.entry.blockers || '',
            timestamp: new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
        };
        this.utilityService.saveStandup(newLog);
        this.entry = { yesterday: '', today: '', blockers: '' };
    }
  }
}
