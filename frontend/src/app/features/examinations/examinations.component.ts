import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-examinations',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Examinations & Results" subtitle="CBSE term assessments, marks entry, grading scales, and report card generation">
    </app-page-header>
    <app-empty-state
      icon="assignment"
      title="Examinations System"
      description="Stage 7 deliverable: Exam schedules, subject marks rosters, draft/review/publish workflow, and PDF report cards."
      actionLabel="Create Exam Schedule"
      actionIcon="schedule"
    ></app-empty-state>
  `
})
export class ExaminationsComponent {}
