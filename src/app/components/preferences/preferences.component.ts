import { Component, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FocusService } from '../../services/focus.service';
import { first } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-preferences',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './preferences.component.html',
  styleUrl: './preferences.component.css'
})
export class PreferencesComponent implements AfterViewInit {
  private focusService = inject(FocusService);

  startTime = '';
  endTime = '';

  constructor() {
    this.focusService.state$.pipe(first()).subscribe((s: any) => {
      this.startTime = s.startTime;
      this.endTime = s.endTime;
    });
  }

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  save() {
    this.focusService.updatePreferences(this.startTime, this.endTime);
    alert('System configuration updated successfully!');
  }
}
