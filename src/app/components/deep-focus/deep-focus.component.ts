import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UtilityService } from '../../services/utility.service';
import { Subscription, timer, interval } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-deep-focus',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>Deep Focus Session</h2>
            <p>Monotask your way to excellence with Pomodoro</p>
        </div>
    </header>

    <div class="focus-container">
        <div class="glass-card timer-card-pomo">
            <div class="timer-circle">
                <svg width="300" height="300" class="ring">
                   <circle class="ring-bg" r="140" cx="150" cy="150" fill="transparent" stroke="rgba(255,255,255,0.05)" stroke-width="8"></circle>
                   <circle class="ring-progress" r="140" cx="150" cy="150" fill="transparent" [style.strokeDashoffset]="offset" stroke-width="8" stroke-linecap="round"></circle>
                </svg>
                <div class="timer-text">
                    <span class="main-time">{{ displayTime }}</span>
                    <span class="phase-label">{{ currentPhase }}</span>
                </div>
            </div>

            <div class="timer-controls">
                <button class="btn btn-secondary" (click)="reset()">Reset</button>
                <button class="btn btn-primary" (click)="toggle()">
                    <i [attr.data-lucide]="isActive ? 'pause' : 'play'"></i>
                    {{ isActive ? 'Pause' : 'Start Focus' }}
                </button>
            </div>

            <div class="presets">
                <button (click)="setPreset(25)">25m</button>
                <button (click)="setPreset(50)">50m</button>
                <button (click)="setPreset(5)">Break</button>
            </div>
        </div>
        
        <div class="glass-card rules">
            <h3>Deep Work Protocol</h3>
            <ul>
                <li><i data-lucide="bell-off"></i> No Slack/Mobile Notifications</li>
                <li><i data-lucide="target"></i> Single Project Focus</li>
                <li><i data-lucide="coffee"></i> No interruptions for 25 mins</li>
            </ul>
        </div>
    </div>
  `
})
export class DeepFocusComponent implements OnInit, OnDestroy {
  private utilityService = inject(UtilityService);
  public timeLeft = 25 * 60;
  public totalTime = 25 * 60;
  public isActive = false;
  public currentPhase = 'Work Phase';
  private timerSub?: Subscription;

  get displayTime() {
    const m = Math.floor(this.timeLeft / 60);
    const s = this.timeLeft % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  get offset() {
    const circle = 2 * Math.PI * 140;
    return circle * (1 - this.timeLeft / this.totalTime);
  }

  ngOnInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  toggle() {
    this.isActive = !this.isActive;
    if (this.isActive) {
      this.timerSub = interval(1000).subscribe(() => {
        if (this.timeLeft > 0) {
          this.timeLeft--;
        } else {
          this.toggle();
          alert('Focus Session Complete!');
        }
      });
    } else {
      this.timerSub?.unsubscribe();
    }
    setTimeout(() => lucide.createIcons(), 0);
  }

  reset() {
    this.isActive = false;
    this.timerSub?.unsubscribe();
    this.timeLeft = this.totalTime;
    setTimeout(() => lucide.createIcons(), 0);
  }

  setPreset(mins: number) {
    this.totalTime = mins * 60;
    this.timeLeft = this.totalTime;
    this.currentPhase = mins <= 5 ? 'Break Phase' : 'Work Phase';
  }

  ngOnDestroy() {
    this.timerSub?.unsubscribe();
  }
}
