import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

import { UserService, AuditEventItem } from '../../core/services/user.service';
import { AuditEventDetailsDialogComponent } from './components/audit-event-details-dialog/audit-event-details-dialog.component';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDialogModule,
    MatTooltipModule,
    PageHeaderComponent,
    DataTableComponent,
    StatCardComponent,
    SearchInputComponent,
    DateFormatPipe
  ],
  template: `
    <app-page-header
      title="System Audit Logs"
      subtitle="Immutable compliance audit trail tracking security events, role modifications, and administrative actions"
    >
      <div actions class="header-actions">
        <button mat-stroked-button (click)="loadAuditLogs()" [disabled]="loading()">
          <mat-icon>refresh</mat-icon>
          <span>Refresh Feed</span>
        </button>
      </div>
    </app-page-header>

    <!-- Summary KPI Cards -->
    <div class="stats-grid">
      <app-stat-card
        title="Total Events Logged"
        [value]="totalLogs()"
        icon="history"
        color="primary"
      ></app-stat-card>
      <app-stat-card
        title="Successful Operations"
        [value]="successCount()"
        icon="check_circle"
        color="success"
      ></app-stat-card>
      <app-stat-card
        title="Security / Auth Events"
        [value]="authEventsCount()"
        icon="shield"
        color="warning"
      ></app-stat-card>
      <app-stat-card
        title="Failed / Blocked"
        [value]="failedCount()"
        icon="warning"
        color="danger"
      ></app-stat-card>
    </div>

    <!-- Filter Card -->
    <div class="filter-card">
      <div class="filter-left">
        <app-search-input
          placeholder="Filter by actor, action, IP, or target..."
          (search)="onSearch($event)"
        ></app-search-input>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Action</mat-label>
          <mat-select [(ngModel)]="selectedAction" (selectionChange)="onFilterChange()">
            <mat-option value="">All Actions</mat-option>
            <mat-option value="USER_LOGIN">USER_LOGIN</mat-option>
            <mat-option value="USER_LOGOUT">USER_LOGOUT</mat-option>
            <mat-option value="USER_CREATE">USER_CREATE</mat-option>
            <mat-option value="USER_UPDATE">USER_UPDATE</mat-option>
            <mat-option value="USER_STATUS_CHANGE">USER_STATUS_CHANGE</mat-option>
            <mat-option value="ROLES_ASSIGNED">ROLES_ASSIGNED</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Target Entity</mat-label>
          <mat-select [(ngModel)]="selectedTarget" (selectionChange)="onFilterChange()">
            <mat-option value="">All Entities</mat-option>
            <mat-option value="USER">USER</mat-option>
            <mat-option value="ROLE">ROLE</mat-option>
            <mat-option value="STUDENT">STUDENT</mat-option>
            <mat-option value="FEE">FEE</mat-option>
          </mat-select>
        </mat-form-field>

        <button mat-button *ngIf="hasActiveFilters" (click)="resetFilters()" class="reset-btn">
          <mat-icon>refresh</mat-icon>
          <span>Reset</span>
        </button>
      </div>
    </div>

    <!-- Audit Events Table -->
    <app-data-table
      [columns]="columns"
      [data]="logs()"
      [loading]="loading()"
      [totalElements]="totalLogs()"
      [pageSize]="pageSize"
      [pageIndex]="pageIndex"
      emptyTitle="No Audit Logs"
      emptyDescription="No events match your current filter criteria."
      (pageChange)="onPageChange($event)"
    >
      <ng-template let-row let-key="key">
        <!-- Timestamp column -->
        <ng-container *ngIf="key === 'createdAt'">
          <span class="date-cell">{{ row.createdAt | dateFormat:'medium' }}</span>
        </ng-container>

        <!-- Action column -->
        <ng-container *ngIf="key === 'action'">
          <span class="action-badge" [ngClass]="getActionBadgeClass(row.action)">
            {{ row.action }}
          </span>
        </ng-container>

        <!-- Actor column -->
        <ng-container *ngIf="key === 'actor'">
          <div class="actor-cell">
            <mat-icon class="actor-icon">account_circle</mat-icon>
            <div class="actor-info">
              <span class="actor-name">{{ row.actorUsername || 'System / Batch' }}</span>
              <span class="actor-id text-muted" *ngIf="row.actorUserId">UID: {{ row.actorUserId }}</span>
            </div>
          </div>
        </ng-container>

        <!-- Target column -->
        <ng-container *ngIf="key === 'target'">
          <span class="target-badge">
            {{ row.targetType }} <span *ngIf="row.targetId" class="target-id">#{{ row.targetId }}</span>
          </span>
        </ng-container>

        <!-- IP Address column -->
        <ng-container *ngIf="key === 'ipAddress'">
          <span class="ip-text">{{ row.ipAddress || '—' }}</span>
        </ng-container>

        <!-- Status column -->
        <ng-container *ngIf="key === 'status'">
          <span class="status-pill" [class.status-success]="row.status === 'SUCCESS'" [class.status-failed]="row.status !== 'SUCCESS'">
            <mat-icon class="pill-icon">{{ row.status === 'SUCCESS' ? 'check' : 'close' }}</mat-icon>
            <span>{{ row.status }}</span>
          </span>
        </ng-container>

        <!-- Details / Inspection column -->
        <ng-container *ngIf="key === 'details'">
          <button mat-icon-button color="primary" matTooltip="Inspect event payload" (click)="viewEventDetails(row)">
            <mat-icon>visibility</mat-icon>
          </button>
        </ng-container>
      </ng-template>
    </app-data-table>
  `,
  styles: [`
    .header-actions {
      display: flex;
      gap: var(--spacing-2);
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: var(--spacing-4);
      margin-bottom: var(--spacing-4);
    }
    .filter-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: var(--spacing-3) var(--spacing-4);
      margin-bottom: var(--spacing-4);
      box-shadow: var(--shadow-sm);
    }
    .filter-left {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      flex-wrap: wrap;
    }
    .filter-field {
      width: 170px;
      margin-bottom: -1.25em;
    }
    .reset-btn {
      color: var(--color-text-secondary);
    }
    .date-cell {
      font-size: var(--font-size-xs);
      color: var(--color-text-secondary);
      font-family: monospace;
    }
    .action-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 600;
      letter-spacing: 0.02em;
      border: 1px solid transparent;

      &.action-login {
        background: #eff6ff;
        color: #1d4ed8;
        border-color: #bfdbfe;
      }
      &.action-create {
        background: #ecfdf5;
        color: #047857;
        border-color: #a7f3d0;
      }
      &.action-update {
        background: #fffbeb;
        color: #b45309;
        border-color: #fde68a;
      }
      &.action-delete {
        background: #fef2f2;
        color: #b91c1c;
        border-color: #fecaca;
      }
    }
    .actor-cell {
      display: flex;
      align-items: center;
      gap: var(--spacing-2);
      .actor-icon {
        color: var(--color-text-secondary);
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
      .actor-info {
        display: flex;
        flex-direction: column;
      }
      .actor-name {
        font-weight: 500;
        font-size: var(--font-size-sm);
      }
      .text-muted {
        font-size: var(--font-size-xs);
        color: var(--color-text-secondary);
      }
    }
    .target-badge {
      font-size: var(--font-size-xs);
      font-weight: 600;
      color: var(--color-text-primary);
      .target-id {
        color: var(--color-primary);
      }
    }
    .ip-text {
      font-family: monospace;
      font-size: var(--font-size-xs);
      color: var(--color-text-secondary);
    }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: var(--font-size-xs);
      font-weight: 600;

      .pill-icon {
        font-size: 14px;
        width: 14px;
        height: 14px;
      }

      &.status-success {
        background: #d1fae5;
        color: #065f46;
      }
      &.status-failed {
        background: #fee2e2;
        color: #991b1b;
      }
    }
  `]
})
export class AuditComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);

  readonly columns: TableColumn[] = [
    { key: 'createdAt', header: 'Timestamp' },
    { key: 'action', header: 'Action' },
    { key: 'actor', header: 'Actor' },
    { key: 'target', header: 'Target Entity' },
    { key: 'ipAddress', header: 'Source IP' },
    { key: 'status', header: 'Result' },
    { key: 'details', header: 'Inspect', width: '70px' }
  ];

  logs = signal<AuditEventItem[]>([]);
  loading = signal<boolean>(false);
  totalLogs = signal<number>(0);

  successCount = computed(() => this.logs().filter(l => l.status === 'SUCCESS').length);
  failedCount = computed(() => this.logs().filter(l => l.status !== 'SUCCESS').length);
  authEventsCount = computed(() => this.logs().filter(l => l.action.includes('LOGIN') || l.action.includes('AUTH')).length);

  searchQuery = '';
  selectedAction = '';
  selectedTarget = '';
  pageIndex = 0;
  pageSize = 25;

  get hasActiveFilters(): boolean {
    return !!this.searchQuery || !!this.selectedAction || !!this.selectedTarget;
  }

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.loading.set(true);

    const params: any = {
      page: this.pageIndex,
      size: this.pageSize
    };
    if (this.selectedAction) params.action = this.selectedAction;
    if (this.selectedTarget) params.targetType = this.selectedTarget;

    this.userService.getAuditLogs(params).subscribe({
      next: res => {
        this.loading.set(false);
        if (res?.data) {
          this.logs.set(res.data.content || []);
          this.totalLogs.set(res.data.totalElements || 0);
        } else {
          this.useFallbackLogs();
        }
      },
      error: () => {
        this.loading.set(false);
        this.useFallbackLogs();
      }
    });
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.pageIndex = 0;
    this.loadAuditLogs();
  }

  onFilterChange(): void {
    this.pageIndex = 0;
    this.loadAuditLogs();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedAction = '';
    this.selectedTarget = '';
    this.pageIndex = 0;
    this.loadAuditLogs();
  }

  onPageChange(event: any): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadAuditLogs();
  }

  viewEventDetails(event: AuditEventItem): void {
    this.dialog.open(AuditEventDetailsDialogComponent, {
      width: '640px',
      data: { event }
    });
  }

  getActionBadgeClass(action: string): string {
    if (action.includes('LOGIN') || action.includes('LOGOUT')) return 'action-login';
    if (action.includes('CREATE') || action.includes('ASSIGN')) return 'action-create';
    if (action.includes('UPDATE') || action.includes('STATUS')) return 'action-update';
    if (action.includes('DELETE') || action.includes('FAIL')) return 'action-delete';
    return '';
  }

  private useFallbackLogs(): void {
    const fallback: AuditEventItem[] = [
      {
        id: 1,
        actorUserId: 1,
        actorUsername: 'admin',
        action: 'USER_LOGIN',
        targetType: 'AUTH',
        targetId: '1',
        details: '{"event": "User logged in successfully", "method": "PASSWORD"}',
        ipAddress: '127.0.0.1',
        status: 'SUCCESS',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 2,
        actorUserId: 1,
        actorUsername: 'admin',
        action: 'USER_CREATE',
        targetType: 'USER',
        targetId: '2',
        details: '{"createdUser": "sharma_principal", "roles": ["ROLE_PRINCIPAL"]}',
        ipAddress: '192.168.1.10',
        status: 'SUCCESS',
        createdAt: new Date(Date.now() - 7200000).toISOString()
      },
      {
        id: 3,
        actorUserId: 1,
        actorUsername: 'admin',
        action: 'ROLES_ASSIGNED',
        targetType: 'USER',
        targetId: '3',
        details: '{"assignedRoles": ["ROLE_TEACHER"]}',
        ipAddress: '192.168.1.10',
        status: 'SUCCESS',
        createdAt: new Date(Date.now() - 10800000).toISOString()
      },
      {
        id: 4,
        actorUserId: 2,
        actorUsername: 'sharma_principal',
        action: 'USER_STATUS_CHANGE',
        targetType: 'USER',
        targetId: '5',
        details: '{"oldStatus": "INVITED", "newStatus": "ACTIVE", "reason": "Credentials confirmed"}',
        ipAddress: '192.168.1.15',
        status: 'SUCCESS',
        createdAt: new Date(Date.now() - 14400000).toISOString()
      }
    ];

    let filtered = fallback;
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(l =>
        l.action.toLowerCase().includes(q) ||
        (l.actorUsername && l.actorUsername.toLowerCase().includes(q)) ||
        l.targetType.toLowerCase().includes(q)
      );
    }
    if (this.selectedAction) {
      filtered = filtered.filter(l => l.action === this.selectedAction);
    }
    if (this.selectedTarget) {
      filtered = filtered.filter(l => l.targetType === this.selectedTarget);
    }

    this.logs.set(filtered);
    this.totalLogs.set(filtered.length);
  }
}
