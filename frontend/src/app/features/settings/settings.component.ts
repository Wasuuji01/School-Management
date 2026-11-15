import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="System & School Settings" subtitle="School identity, branding, affiliation numbers, and operational configurations">
    </app-page-header>
    <app-empty-state
      icon="settings"
      title="School Settings"
      description="Stage 3 deliverable: School profile, logo upload to Supabase Storage, and regional configuration."
      actionLabel="Edit School Profile"
      actionIcon="edit"
    ></app-empty-state>
  `
})
export class SettingsComponent {}
