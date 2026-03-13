import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SprintTask {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  assignee: string;
  status: 'Backlog' | 'In Progress' | 'Review' | 'Done';
}

@Injectable({
  providedIn: 'root'
})
export class SprintService {
  private tasks = new BehaviorSubject<SprintTask[]>(this.getInitialTasks());
  public tasks$: Observable<SprintTask[]> = this.tasks.asObservable();

  private getInitialTasks(): SprintTask[] {
    return [
      { id: '101', title: 'Auth Module Refactor', priority: 'High', assignee: 'Prasad', status: 'In Progress' },
      { id: '102', title: 'Canvas API Integration', priority: 'Medium', assignee: 'Snehal', status: 'Backlog' },
      { id: '103', title: 'User Profile UI', priority: 'Low', assignee: 'Rahul', status: 'Done' },
      { id: '104', title: 'Performance Audit', priority: 'High', assignee: 'Vikram', status: 'Review' },
      { id: '105', title: 'Unit Test Coverage', priority: 'Medium', assignee: 'Prasad', status: 'In Progress' },
      { id: '106', title: 'Dashboard Redesign', priority: 'Medium', assignee: 'Rahul', status: 'Backlog' },
      { id: '107', title: 'Database Optimization', priority: 'High', assignee: 'Snehal', status: 'Done' }
    ];
  }

  public moveTask(taskId: string, newStatus: SprintTask['status']) {
    const updatedTasks = this.tasks.value.map(task => 
      task.id === taskId ? { ...task, status: newStatus } : task
    );
    this.tasks.next(updatedTasks);
  }
}
