import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

declare var lucide: any;

@Component({
  selector: 'app-growth-matrix',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>Growth Matrix</h2>
            <p>Skill development and certification roadmap</p>
        </div>
    </header>

    <div class="skills-grid">
        @for (skill of skills; track skill.name) {
            <div class="glass-card skill-card">
                <div class="skill-header">
                    <i [attr.data-lucide]="skill.icon"></i>
                    <h4>{{ skill.name }}</h4>
                </div>
                <div class="skill-progress">
                    <div class="progress-track">
                        <div class="progress-fill" [style.width]="skill.level + '%'"></div>
                    </div>
                    <span class="level-text">{{ skill.level }}% Mastery</span>
                </div>
                <div class="badge-row">
                    @for (badge of skill.badges; track badge) {
                        <span class="mini-badge">{{ badge }}</span>
                    }
                </div>
            </div>
        }
    </div>
  `
})
export class GrowthMatrixComponent implements AfterViewInit {
  public skills = [
    { name: 'Angular Architecture', icon: 'layers', level: 85, badges: ['Signals Expert', 'RXJS Guru'] },
    { name: 'Cloud Infrastructure', icon: 'cloud', level: 62, badges: ['AWS Certified'] },
    { name: 'System Design', icon: 'git-branch', level: 45, badges: ['Architect L1'] },
    { name: 'Cyber Security', icon: 'shield-check', level: 30, badges: ['OWASP Cert'] }
  ];

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
