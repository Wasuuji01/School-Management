import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-admissions',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Admissions Management" subtitle="Manage student intake, admission enquiries, and application workflows">
    </app-page-header>
    <app-empty-state
      icon="how_to_reg"
      title="Admissions Module"
      description="The admissions workflow is ready for Stage 4 implementation. Support for 6-step registration, document verification, and admission approval."
      actionLabel="Create Sample Enquiry"
      actionIcon="add"
    ></app-empty-state>
  `
})
export class AdmissionsComponent {}
