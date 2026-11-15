import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-homework',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Homework & Assignments" subtitle="Assign classwork, upload study materials, and monitor student submissions">
    </app-page-header>
    <app-empty-state
      icon="menu_book"
      title="Homework Assignments"
      description="Stage 8 deliverable: Teacher assignment posts, attachments via Supabase Storage, and student submissions."
      actionLabel="Create Assignment"
      actionIcon="add"
    ></app-empty-state>
  `
})
export class HomeworkComponent {}
