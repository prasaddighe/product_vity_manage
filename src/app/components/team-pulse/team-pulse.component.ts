import { Component, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamService, TeamMember } from '../../services/team.service';
import { Observable } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-team-pulse',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>Team Pulse</h2>
            <p>Real-time collaboration and availability monitor</p>
        </div>
    </header>

    <div class="team-grid">
        @for (member of (members$ | async); track member.id) {
            <div class="glass-card team-card" [class.focused]="member.status === 'Focused'">
                <div class="card-status" [ngClass]="member.status.toLowerCase().replace(' ', '-')"></div>
                <div class="member-header">
                    <div class="avatar-large">{{ member.avatar }}</div>
                    <div class="member-info">
                        <h3>{{ member.name }}</h3>
                        <p>{{ member.role }}</p>
                    </div>
                </div>
                
                <div class="metrics-row">
                    <div class="metric">
                        <label>Availability</label>
                        <span [class]="member.status.toLowerCase().replace(' ', '-')">{{ member.status }}</span>
                    </div>
                    <div class="metric">
                        <label>Focus Score</label>
                        <span class="score">{{ member.focusScore }}%</span>
                    </div>
                </div>

                <div class="activity-footer">
                    <i data-lucide="clock" style="width: 14px;"></i>
                    <span>Active: {{ member.lastActive }}</span>
                </div>
            </div>
        }
    </div>
  `
})
export class TeamPulseComponent implements AfterViewInit {
  public members$ = inject(TeamService).members$;

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
