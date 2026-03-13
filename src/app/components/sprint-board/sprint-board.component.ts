import { Component, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SprintService, SprintTask } from '../../services/sprint.service';
import { map } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-sprint-board',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="top-bar">
        <div class="welcome-msg">
            <h2>Sprint Canvas</h2>
            <p>Visualizing task flow and delivery pipeline</p>
        </div>
    </header>

    <div class="kanban-board">
        @for (column of columns; track column) {
            @if (getTasksByStatus(column) | async; as tasks) {
                <div class="kanban-column">
                    <div class="column-header">
                        <h4>{{ column }}</h4>
                        <span class="count">{{ tasks.length }}</span>
                    </div>
                    
                    <div class="task-container">
                        @for (task of tasks; track task.id) {
                            <div class="glass-card task-card-adv">
                                <div class="priority-tag" [ngClass]="task.priority.toLowerCase()">{{ task.priority }}</div>
                                <h5>{{ task.title }}</h5>
                                <div class="task-footer">
                                    <span class="assignee"><i data-lucide="user"></i> {{ task.assignee }}</span>
                                    <span class="id">#{{ task.id }}</span>
                                </div>
                            </div>
                        }
                    </div>
                </div>
            }
        }
    </div>
  `
})
export class SprintBoardComponent implements AfterViewInit {
  private sprintService = inject(SprintService);
  public columns: Array<'Backlog' | 'In Progress' | 'Review' | 'Done'> = ['Backlog', 'In Progress', 'Review', 'Done'];

  getTasksByStatus(status: string) {
    return this.sprintService.tasks$.pipe(
      map((tasks: SprintTask[]) => tasks.filter((t: SprintTask) => t.status === status))
    );
  }

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
