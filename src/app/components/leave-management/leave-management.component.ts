import { Component, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LeaveService, LeaveRequest, LeaveBalance } from '../../services/leave.service';
import { AuthService, User } from '../../services/auth.service';
import { BehaviorSubject, combineLatest, map, tap } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-leave-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './leave-management.component.html',
  styleUrl: './leave-management.component.css'
})
export class LeaveManagementComponent implements AfterViewInit {
  private leaveService = inject(LeaveService);
  private authService = inject(AuthService);
  
  public currentUser$ = this.authService.currentUser$;
  public leaves$ = this.leaveService.leaves$;
  public balances$ = this.leaveService.balances$;
  public readonly pageSize = 10;
  public currentPage = 1;
  private readonly currentPage$ = new BehaviorSubject<number>(1);
  
  public filteredLeaves$ = this.leaves$.pipe(
    map(leaves => {
      const user = JSON.parse(localStorage.getItem('devpulse_user') || '{}');
      if (user.role === 'Admin') return leaves;
      return leaves.filter(l => l.userName === user.username);
    }),
    tap(leaves => {
      const totalPages = this.getTotalPages(leaves.length);
      if (this.currentPage > totalPages) {
        this.goToPage(totalPages);
      }
    })
  );

  public paginatedLeaves$ = combineLatest([this.filteredLeaves$, this.currentPage$]).pipe(
    map(([leaves, currentPage]) => {
      const start = (currentPage - 1) * this.pageSize;
      return leaves.slice(start, start + this.pageSize);
    })
  );
  
  public showRequestForm = false;
  public newLeave = {
    type: 'Casual' as any,
    startDate: '',
    endDate: '',
    reason: ''
  };

  constructor() {}

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  getTypeColor(type: string): string {
    switch(type) {
      case 'Sick': return '#ef4444';
      case 'Casual': return '#f59e0b';
      case 'Earned': return '#3b82f6';
      case 'Maternity/Paternity': return '#8b5cf6';
      default: return '#94a3b8';
    }
  }

  calculateDays(start: string, end: string): number {
    if (!start || !end) return 0;
    const s = new Date(start);
    const e = new Date(end);
    const diff = e.getTime() - s.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24)) + 1 || 0;
  }

  getTotalPages(totalRecords: number): number {
    return Math.max(1, Math.ceil(totalRecords / this.pageSize));
  }

  getStartRecord(totalRecords: number): number {
    if (totalRecords === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  getEndRecord(totalRecords: number): number {
    return Math.min(this.currentPage * this.pageSize, totalRecords);
  }

  goToPage(page: number) {
    const nextPage = Math.max(1, page);
    this.currentPage = nextPage;
    this.currentPage$.next(nextPage);
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.goToPage(this.currentPage - 1);
    }
  }

  nextPage(totalRecords: number) {
    const totalPages = this.getTotalPages(totalRecords);
    if (this.currentPage < totalPages) {
      this.goToPage(this.currentPage + 1);
    }
  }

  cancelLeave(id: string) {
    if (confirm('Are you sure you want to cancel this leave request?')) {
      this.leaveService.cancelLeave(id);
    }
  }

  updateStatus(id: string, status: 'Approved' | 'Rejected') {
    if (confirm(`Are you sure you want to ${status.toLowerCase()} this request?`)) {
      this.leaveService.updateStatus(id, status);
      setTimeout(() => { if (typeof lucide !== 'undefined') lucide.createIcons(); }, 0);
    }
  }

  onSubmit() {
    const user = JSON.parse(localStorage.getItem('devpulse_user') || '{}');
    if (this.newLeave.type && this.newLeave.startDate && this.newLeave.endDate && this.newLeave.reason) {
      this.leaveService.applyLeave({
        userName: user.username || 'System User',
        type: this.newLeave.type,
        startDate: this.newLeave.startDate,
        endDate: this.newLeave.endDate,
        reason: this.newLeave.reason
      });
      this.showRequestForm = false;
      this.newLeave = { type: 'Casual', startDate: '', endDate: '', reason: '' };
      setTimeout(() => { if (typeof lucide !== 'undefined') lucide.createIcons(); }, 0);
    }
  }
}
