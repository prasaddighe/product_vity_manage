import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

declare var lucide: any;

@Component({
  selector: 'app-delivery-metrics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>Delivery Metrics</h2>
            <p>Quantitative analysis of development output</p>
        </div>
    </header>

    <div class="stats-bar">
        <div class="glass-card mini-stat">
            <div class="stat-icon bg-blue"><i data-lucide="git-pull-request"></i></div>
            <div class="stat-info">
                <h4>Open PRs</h4>
                <span>12</span>
            </div>
        </div>
        <div class="glass-card mini-stat">
            <div class="stat-icon bg-teal"><i data-lucide="check-circle"></i></div>
            <div class="stat-info">
                <h4>Merged Today</h4>
                <span>8</span>
            </div>
        </div>
        <div class="glass-card mini-stat">
            <div class="stat-icon bg-indigo"><i data-lucide="git-commit"></i></div>
            <div class="stat-info">
                <h4>Weekly Commits</h4>
                <span>142</span>
            </div>
        </div>
        <div class="glass-card mini-stat">
            <div class="stat-icon bg-amber"><i data-lucide="bug"></i></div>
            <div class="stat-info">
                <h4>Bugs Resolved</h4>
                <span>24</span>
            </div>
        </div>
    </div>

    <div class="glass-card" style="margin-top: 2rem;">
        <div class="card-header">
            <h3 class="card-title"><i data-lucide="trending-up"></i> Throughput Velocity</h3>
        </div>
        <div class="chart-placeholder">
            <div class="bar" style="height: 40%"><span>Mon</span></div>
            <div class="bar" style="height: 70%"><span>Tue</span></div>
            <div class="bar" style="height: 55%"><span>Wed</span></div>
            <div class="bar" style="height: 90%"><span>Thu</span></div>
            <div class="bar" style="height: 65%"><span>Fri</span></div>
        </div>
    </div>
  `
})
export class DeliveryMetricsComponent implements AfterViewInit {
  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
