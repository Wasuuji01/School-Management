import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Staff & Teachers" subtitle="Manage employee profiles, designations, and class/subject teacher assignments">
    </app-page-header>
    <app-empty-state
      icon="badge"
      title="Staff Management"
      description="Stage 4 deliverable: Staff directory, teacher profiles, qualifications, and academic teaching assignments."
      actionLabel="Add Staff Member"
      actionIcon="person_add"
    ></app-empty-state>
  `
})
export class StaffComponent {}
