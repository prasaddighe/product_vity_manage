import { Component, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FocusService } from '../../services/focus.service';
import { Router } from '@angular/router';

declare var lucide: any;

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css'
})
export class ProjectsComponent implements AfterViewInit {
  private focusService = inject(FocusService);
  private router = inject(Router);

  public projects = this.focusService.availableProjects;

  constructor() {}

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  public focusOn(id: string) {
    this.focusService.setActiveProject(id);
    this.router.navigate(['/dashboard']);
  }
}
