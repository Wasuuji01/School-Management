import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Institutional Reports" subtitle="Generate academic summaries, fee collections, attendance trends, and exports">
    </app-page-header>
    <app-empty-state
      icon="analytics"
      title="Reporting & Analytics"
      description="Stage 8 deliverable: Excel/CSV export, JasperReports PDF generation, and Apache ECharts visualizations."
      actionLabel="View Standard Reports"
      actionIcon="assessment"
    ></app-empty-state>
  `
})
export class ReportsComponent {}
