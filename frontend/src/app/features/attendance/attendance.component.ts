import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Attendance Operations" subtitle="Daily student and staff attendance recording, correction workflows, and monthly summaries">
    </app-page-header>
    <app-empty-state
      icon="event_available"
      title="Daily Attendance Register"
      description="Stage 5 deliverable: Class roster attendance, teacher-scoped views, audited corrections, and parent visibility."
      actionLabel="Take Attendance"
      actionIcon="checklist"
    ></app-empty-state>
  `
})
export class AttendanceComponent {}
