import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="System Audit Logs" subtitle="Immutable audit trail of sensitive academic, financial, and access events">
    </app-page-header>
    <app-empty-state
      icon="history"
      title="Audit Trail"
      description="Stage 2 deliverable: Trace actor, IP address, timestamp, affected entity, and outcome of sensitive operations."
      actionLabel="Filter Logs"
      actionIcon="filter_list"
    ></app-empty-state>
  `
})
export class AuditComponent {}
