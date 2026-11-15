import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Fee Collection & Accounting" subtitle="Manage fee structures, student ledgers, collections, concessions, and receipts">
    </app-page-header>
    <app-empty-state
      icon="account_balance_wallet"
      title="Finance & Fees Module"
      description="Stage 6 deliverable: Idempotent payment recording, PDF receipts, installment dues aging, and Cashfree payment integration."
      actionLabel="Collect Fee"
      actionIcon="add_card"
    ></app-empty-state>
  `
})
export class FeesComponent {}
