import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="User & Role Administration" subtitle="Manage portal access, user statuses, role assignments, and permissions">
    </app-page-header>
    <app-empty-state
      icon="manage_accounts"
      title="User Management"
      description="Stage 2 deliverable: User list, role permissions matrix, account activation, and credential recovery."
      actionLabel="Create User"
      actionIcon="person_add"
    ></app-empty-state>
  `
})
export class UsersComponent {}
