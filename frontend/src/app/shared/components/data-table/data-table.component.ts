import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { LoadingSpinnerComponent } from '../loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';

export interface TableColumn {
  key: string;
  header: string;
  sortable?: boolean;
  width?: string;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    LoadingSpinnerComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="table-container">
      <app-loading-spinner *ngIf="loading" [overlay]="true" message="Loading records..."></app-loading-spinner>

      <div class="table-responsive">
        <table mat-table [dataSource]="data" matSort (matSortChange)="sortChange.emit($event)" class="w-full">
          <ng-container *ngFor="let col of columns" [matColumnDef]="col.key">
            <th mat-header-cell *matHeaderCellDef [mat-sort-header]="col.sortable ? col.key : ''" [disabled]="!col.sortable">
              {{ col.header }}
            </th>
            <td mat-cell *matCellDef="let row">
              <ng-container *ngIf="cellTemplate">
                <ng-container *ngTemplateOutlet="cellTemplate; context: { $implicit: row, key: col.key }"></ng-container>
              </ng-container>
              <ng-container *ngIf="!cellTemplate">
                {{ row[col.key] }}
              </ng-container>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>
        </table>
      </div>

      <app-empty-state
        *ngIf="!loading && (!data || data.length === 0)"
        [title]="emptyTitle"
        [description]="emptyDescription"
      ></app-empty-state>

      <mat-paginator
        *ngIf="totalElements > 0"
        [length]="totalElements"
        [pageSize]="pageSize"
        [pageSizeOptions]="pageSizeOptions"
        [pageIndex]="pageIndex"
        (page)="pageChange.emit($event)"
        showFirstLastButtons
      ></mat-paginator>
    </div>
  `,
  styles: [`
    .table-container {
      position: relative;
      background: var(--color-surface);
      border-radius: var(--radius-md);
      border: 1px solid var(--color-border);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
    }
    .table-responsive {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th.mat-header-cell {
      font-size: var(--font-size-xs);
      font-weight: 600;
      color: var(--color-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: var(--color-background);
      border-bottom: 1px solid var(--color-border);
      padding: var(--spacing-3) var(--spacing-4);
    }
    td.mat-cell {
      font-size: var(--font-size-sm);
      color: var(--color-text-primary);
      border-bottom: 1px solid var(--color-border-light);
      padding: var(--spacing-3) var(--spacing-4);
    }
    .table-row:hover {
      background-color: var(--color-background);
    }
  `]
})
export class DataTableComponent {
  @Input({ required: true }) columns: TableColumn[] = [];
  @Input({ required: true }) data: any[] = [];
  @Input() loading = false;
  @Input() totalElements = 0;
  @Input() pageSize = 25;
  @Input() pageIndex = 0;
  @Input() pageSizeOptions = [10, 25, 50, 100];
  @Input() emptyTitle = 'No records found';
  @Input() emptyDescription = 'There are no items to display matching your criteria.';

  @Output() pageChange = new EventEmitter<PageEvent>();
  @Output() sortChange = new EventEmitter<Sort>();

  @ContentChild('cellTemplate') cellTemplate?: TemplateRef<any>;

  get displayedColumns(): string[] {
    return this.columns.map(c => c.key);
  }
}
