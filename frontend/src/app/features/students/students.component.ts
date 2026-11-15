import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Student Directory" subtitle="Manage active enrollments, student records, and guardian links for 2,000+ students">
    </app-page-header>
    <app-empty-state
      icon="people"
      title="Students Registry"
      description="Stage 4 deliverable: Server-side paginated roster, profile views, guardian mapping, and promotion history."
      actionLabel="Add Student"
      actionIcon="person_add"
    ></app-empty-state>
  `
})
export class StudentsComponent {}
