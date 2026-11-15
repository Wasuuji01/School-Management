import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-notices',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Notices & Circulars" subtitle="Broadcast institutional announcements to staff, parents, and students">
    </app-page-header>
    <app-empty-state
      icon="campaign"
      title="Communication Hub"
      description="Stage 8 deliverable: Role and class-targeted circulars, expiry scheduling, and push notifications via FCM."
      actionLabel="Create Circular"
      actionIcon="add_alert"
    ></app-empty-state>
  `
})
export class NoticesComponent {}
