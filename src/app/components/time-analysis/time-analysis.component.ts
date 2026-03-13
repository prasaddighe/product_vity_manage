import { Component, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FocusService } from '../../services/focus.service';
import { map } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-time-analysis',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>Time Distribution</h2>
            <p>Visualizing where your focus is being allocated</p>
        </div>
    </header>

    <div class="analysis-grid">
        <div class="glass-card stat-detail">
            <h3>Project Allocation</h3>
            <div class="chart-wrapper">
                @for (p of (stats$ | async); track p.name) {
                    <div class="chart-row">
                        <div class="label-box">
                            <span>{{ p.name }}</span>
                            <span>{{ p.percentage }}%</span>
                        </div>
                        <div class="progress-track-adv">
                            <div class="fill" [style.width]="p.percentage + '%'" [style.background]="p.color"></div>
                        </div>
                    </div>
                }
            </div>
        </div>

        <div class="glass-card insights">
            <h3>Focus Optimization</h3>
            <div class="insight-item">
                <i data-lucide="zap" class="text-amber"></i>
                <p>You spend **68%** of your active time on Backend logic today.</p>
            </div>
            <div class="insight-item">
                <i data-lucide="coffee" class="text-teal"></i>
                <p>Break duration is within healthy limits (approx 12 min/hr).</p>
            </div>
        </div>
    </div>
  `
})
export class TimeAnalysisComponent implements AfterViewInit {
  private focusService = inject(FocusService);
  
  public stats$ = this.focusService.history$.pipe(
    map(history => {
       // Mocking some dynamic calculation for demonstration
       return [
         { name: 'DevPulse-UI', percentage: 45, color: '#3b82f6' },
         { name: 'Backend-Core', percentage: 30, color: '#8b5cf6' },
         { name: 'Documentation', percentage: 15, color: '#14b8a6' },
         { name: 'Bug Fixes', percentage: 10, color: '#f59e0b' }
       ];
    })
  );

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
