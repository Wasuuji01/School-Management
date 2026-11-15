import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-timetable',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Class & Teacher Timetable" subtitle="Manage weekly period schedules, teacher allocations, and conflict detection">
    </app-page-header>
    <app-empty-state
      icon="schedule"
      title="Timetable Schedule"
      description="Stage 8 deliverable: Weekly grid view, period timing definitions, and teacher conflict resolution."
      actionLabel="Build Timetable"
      actionIcon="calendar_month"
    ></app-empty-state>
  `
})
export class TimetableComponent {}
