import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface LeaveRequest {
  id: string;
  userName: string;
  type: 'Sick' | 'Casual' | 'Earned' | 'Maternity/Paternity';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
}

export interface LeaveBalance {
  type: string;
  allocated: number;
  used: number;
  remaining: number;
  color: string;
}

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private leaves = new BehaviorSubject<LeaveRequest[]>([
    { id: '1', userName: 'Snehal', type: 'Casual', startDate: '2026-03-10', endDate: '2026-03-11', reason: 'Family function', status: 'Approved', appliedOn: '2026-03-01' },
    { id: '2', userName: 'Rahul', type: 'Sick', startDate: '2026-03-05', endDate: '2026-03-05', reason: 'Fever', status: 'Pending', appliedOn: '2026-03-04' },
    { id: '3', userName: 'Amit', type: 'Earned', startDate: '2026-04-10', endDate: '2026-04-15', reason: 'Vacation', status: 'Approved', appliedOn: '2026-02-15' },
    { id: '4', userName: 'Priya', type: 'Casual', startDate: '2026-03-20', endDate: '2026-03-22', reason: 'Personal work', status: 'Pending', appliedOn: '2026-03-02' },
    { id: '5', userName: 'Vikram', type: 'Sick', startDate: '2026-03-01', endDate: '2026-03-03', reason: 'Flu', status: 'Rejected', appliedOn: '2026-02-28' },
    { id: '6', userName: 'Sonal', type: 'Casual', startDate: '2026-03-25', endDate: '2026-03-26', reason: 'Wedding', status: 'Pending', appliedOn: '2026-03-03' },
    { id: '7', userName: 'Kunal', type: 'Earned', startDate: '2026-05-01', endDate: '2026-05-10', reason: 'Home renovation', status: 'Approved', appliedOn: '2026-01-20' },
    { id: '8', userName: 'Nisha', type: 'Sick', startDate: '2026-02-10', endDate: '2026-02-11', reason: 'Cold', status: 'Approved', appliedOn: '2026-02-05' },
    { id: '9', userName: 'Rohan', type: 'Casual', startDate: '2026-03-15', endDate: '2026-03-15', reason: 'Bank work', status: 'Pending', appliedOn: '2026-03-04' },
    { id: '10', userName: 'Anjali', type: 'Earned', startDate: '2026-06-12', endDate: '2026-06-15', reason: 'Trip to Manali', status: 'Pending', appliedOn: '2026-03-01' },
    { id: '11', userName: 'Deepak', type: 'Sick', startDate: '2026-03-12', endDate: '2026-03-13', reason: 'Headache', status: 'Pending', appliedOn: '2026-03-04' },
    { id: '12', userName: 'Megha', type: 'Casual', startDate: '2026-04-05', endDate: '2026-04-07', reason: 'Sister\'s birthday', status: 'Pending', appliedOn: '2026-03-04' },
    { id: '13', userName: 'Sanjay', type: 'Earned', startDate: '2026-07-01', endDate: '2026-07-05', reason: 'Summer break', status: 'Approved', appliedOn: '2026-01-05' },
    { id: '14', userName: 'Ritu', type: 'Sick', startDate: '2026-01-15', endDate: '2026-01-16', reason: 'Dental checkup', status: 'Approved', appliedOn: '2026-01-10' },
    { id: '15', userName: 'Yash', type: 'Casual', startDate: '2026-03-30', endDate: '2026-03-31', reason: 'Meeting friends', status: 'Pending', appliedOn: '2026-03-04' }
  ]);

  public leaves$ = this.leaves.asObservable();

  private balances = new BehaviorSubject<LeaveBalance[]>([
    { type: 'Sick', allocated: 12, used: 2, remaining: 10, color: '#ef4444' },
    { type: 'Casual', allocated: 10, used: 4, remaining: 6, color: '#f59e0b' },
    { type: 'Earned', allocated: 18, used: 5, remaining: 13, color: '#3b82f6' },
    { type: 'Maternity/Paternity', allocated: 90, used: 0, remaining: 90, color: '#8b5cf6' }
  ]);

  public balances$ = this.balances.asObservable();

  constructor() {}

  applyLeave(request: Omit<LeaveRequest, 'id' | 'status' | 'appliedOn'>) {
    const currentLeaves = this.leaves.value;
    const newLeave: LeaveRequest = {
      ...request,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0]
    };
    this.leaves.next([newLeave, ...currentLeaves]);
  }

  cancelLeave(id: string) {
    const currentLeaves = this.leaves.value;
    this.leaves.next(currentLeaves.filter(l => l.id !== id));
  }

  updateStatus(id: string, status: 'Approved' | 'Rejected') {
    const currentLeaves = this.leaves.value;
    const updatedLeaves = currentLeaves.map(leave => 
      leave.id === id ? { ...leave, status } : leave
    );
    this.leaves.next(updatedLeaves);
  }
}
