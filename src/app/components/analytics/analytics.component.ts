import { Component, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FocusService } from '../../services/focus.service';
import { Observable, map } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.css'
})
export class AnalyticsComponent implements AfterViewInit {
  private focusService = inject(FocusService);

  public history$: Observable<any[]> = this.focusService.history$.pipe(
    map((h: any) => Object.keys(h).sort((a,b) => new Date(b).getTime() - new Date(a).getTime()).map(date => ({
      date,
      ...h[date]
    })))
  );

  constructor() {}

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  fmtShort(s: number) {
    return this.focusService.fmtSecsShort(s);
  }
}
