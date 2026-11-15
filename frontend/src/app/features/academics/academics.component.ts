import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-academics',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Academic Setup" subtitle="Configure sessions, classes (Nursery to XII), sections, and subject mapping">
    </app-page-header>
    <app-empty-state
      icon="school"
      title="Academic Configuration"
      description="Stage 3 deliverable: Classes, sections, subjects, session terms, and holiday calendar configuration."
      actionLabel="Configure Classes"
      actionIcon="settings"
    ></app-empty-state>
  `
})
export class AcademicsComponent {}
