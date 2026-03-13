import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

declare var lucide: any;

@Component({
  selector: 'app-milestones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>The Big 3 Milestones</h2>
            <p>Define your primary objectives for maximum impact today</p>
        </div>
    </header>

    <div class="milestone-grid">
        @for (m of milestones; track m.idx) {
            <div class="glass-card milestone-card" [class.done]="m.completed">
                <div class="m-index">{{ m.idx }}</div>
                <div class="m-content">
                    <input type="text" [(ngModel)]="m.text" placeholder="Set a high-impact goal..." [disabled]="m.completed">
                    <div class="m-actions">
                        <button class="check-btn" (click)="m.completed = !m.completed">
                             <i [attr.data-lucide]="m.completed ? 'check-circle-2' : 'circle'"></i>
                        </button>
                    </div>
                </div>
                @if (m.completed) {
                   <div class="m-complete-msg">Objective Reached <i data-lucide="sparkles"></i></div>
                }
            </div>
        }
    </div>

    <div class="glass-card info-section" style="margin-top: 2rem;">
        <h3>Why 'The Big 3'?</h3>
        <p>Productivity isn't about doing more; it's about doing what matters. Focus on 3 essential tasks to overcome overwhelm and drive real progress.</p>
    </div>
  `
})
export class MilestonesComponent implements AfterViewInit {
  public milestones = [
    { idx: 1, text: '', completed: false },
    { idx: 2, text: '', completed: false },
    { idx: 3, text: '', completed: false }
  ];

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
