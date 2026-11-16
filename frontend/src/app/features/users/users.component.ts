import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

import { UserService } from '../../core/services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from '../../core/models/user.model';
import { CreateUserDialogComponent } from './components/create-user-dialog/create-user-dialog.component';
import { AssignRolesDialogComponent } from './components/assign-roles-dialog/assign-roles-dialog.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatFormFieldModule,
    MatChipsModule,
    MatDialogModule,
    MatTooltipModule,
    PageHeaderComponent,
    DataTableComponent,
    StatCardComponent,
    StatusBadgeComponent,
    SearchInputComponent,
    DateFormatPipe,
    InitialsPipe
  ],
  template: `
    <app-page-header
      title="User & Access Administration"
      subtitle="Institutional RBAC, credential provisioning, access audit, and account status management"
    >
      <div actions class="header-actions">
        <button mat-flat-button color="primary" (click)="openCreateUserDialog()">
          <mat-icon>person_add</mat-icon>
          <span>Invite / Add User</span>
        </button>
      </div>
    </app-page-header>

    <!-- Summary KPI Cards -->
    <div class="stats-grid">
      <app-stat-card
        title="Total Accounts"
        [value]="totalUsers()"
        icon="groups"
        color="primary"
      ></app-stat-card>
      <app-stat-card
        title="Active Users"
        [value]="activeUsersCount()"
        icon="check_circle"
        color="success"
      ></app-stat-card>
      <app-stat-card
        title="Pending Invites"
        [value]="invitedUsersCount()"
        icon="mail"
        color="warning"
      ></app-stat-card>
      <app-stat-card
        title="Suspended / Disabled"
        [value]="suspendedUsersCount()"
        icon="block"
        color="danger"
      ></app-stat-card>
    </div>

    <!-- Filter Toolbar -->
    <div class="filter-card">
      <div class="filter-left">
        <app-search-input
          placeholder="Search by username, email, or phone..."
          (search)="onSearch($event)"
        ></app-search-input>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="selectedStatus" (selectionChange)="onFilterChange()">
            <mat-option value="">All Statuses</mat-option>
            <mat-option value="ACTIVE">Active</mat-option>
            <mat-option value="INVITED">Invited</mat-option>
            <mat-option value="SUSPENDED">Suspended</mat-option>
            <mat-option value="DEACTIVATED">Deactivated</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Role</mat-label>
          <mat-select [(ngModel)]="selectedRole" (selectionChange)="onFilterChange()">
            <mat-option value="">All Roles</mat-option>
            <mat-option value="ROLE_ADMIN">Admin</mat-option>
            <mat-option value="ROLE_PRINCIPAL">Principal</mat-option>
            <mat-option value="ROLE_TEACHER">Teacher</mat-option>
            <mat-option value="ROLE_ACCOUNTANT">Accountant</mat-option>
            <mat-option value="ROLE_LIBRARIAN">Librarian</mat-option>
            <mat-option value="ROLE_PARENT">Parent</mat-option>
            <mat-option value="ROLE_STUDENT">Student</mat-option>
          </mat-select>
        </mat-form-field>

        <button mat-button *ngIf="hasActiveFilters" (click)="resetFilters()" class="reset-btn">
          <mat-icon>refresh</mat-icon>
          <span>Reset</span>
        </button>
      </div>

      <div class="filter-right">
        <button mat-stroked-button (click)="loadUsers()" [disabled]="loading()">
          <mat-icon>sync</mat-icon>
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- Data Table -->
    <app-data-table
      [columns]="columns"
      [data]="users()"
      [loading]="loading()"
      [totalElements]="totalUsers()"
      [pageSize]="pageSize"
      [pageIndex]="pageIndex"
      emptyTitle="No Users Found"
      emptyDescription="No system user accounts match the current filter criteria."
      (pageChange)="onPageChange($event)"
    >
      <ng-template let-row let-key="key">
        <!-- User identity column -->
        <ng-container *ngIf="key === 'user'">
          <div class="user-cell">
            <div class="avatar-circle">
              {{ row.username | initials }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ row.username }}</span>
              <span class="user-email">{{ row.email }}</span>
            </div>
          </div>
        </ng-container>

        <!-- Phone column -->
        <ng-container *ngIf="key === 'phone'">
          <span class="phone-text">{{ row.phone || '—' }}</span>
        </ng-container>

        <!-- Roles column -->
        <ng-container *ngIf="key === 'roles'">
          <div class="roles-container">
            @for (role of row.roles; track role.code) {
              <span class="role-badge" [ngClass]="getRoleBadgeClass(role.code)">
                {{ formatRoleName(role.code) }}
              </span>
            }
          </div>
        </ng-container>

        <!-- Status column -->
        <ng-container *ngIf="key === 'status'">
          <app-status-badge [status]="row.status"></app-status-badge>
        </ng-container>

        <!-- Created date column -->
        <ng-container *ngIf="key === 'createdAt'">
          <span class="date-text">{{ row.createdAt | dateFormat:'mediumDate' }}</span>
        </ng-container>

        <!-- Actions menu -->
        <ng-container *ngIf="key === 'actions'">
          <button mat-icon-button [matMenuTriggerFor]="userMenu" [matMenuTriggerData]="{ user: row }">
            <mat-icon>more_vert</mat-icon>
          </button>
        </ng-container>
      </ng-template>
    </app-data-table>

    <!-- Row context menu -->
    <mat-menu #userMenu="matMenu">
      <ng-template matMenuContent let-user="user">
        <button mat-menu-item (click)="openAssignRolesDialog(user)">
          <mat-icon>admin_panel_settings</mat-icon>
          <span>Manage Roles</span>
        </button>

        <button mat-menu-item *ngIf="user.status !== 'ACTIVE'" (click)="changeUserStatus(user, 'ACTIVE')">
          <mat-icon color="primary">check_circle</mat-icon>
          <span>Activate Account</span>
        </button>

        <button mat-menu-item *ngIf="user.status === 'ACTIVE'" (click)="confirmSuspendUser(user)">
          <mat-icon color="warn">pause_circle</mat-icon>
          <span>Suspend Account</span>
        </button>

        <button mat-menu-item *ngIf="user.status !== 'DEACTIVATED'" (click)="confirmDeactivateUser(user)">
          <mat-icon color="warn">block</mat-icon>
          <span>Deactivate Account</span>
        </button>
      </ng-template>
    </mat-menu>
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
      gap: var(--spacing-3);
      flex-wrap: wrap;
    }
    .filter-left {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      flex-wrap: wrap;
      flex: 1;
    }
    .filter-field {
      width: 170px;
      margin-bottom: -1.25em;
    }
    .reset-btn {
      color: var(--color-text-secondary);
    }
    .user-cell {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
    }
    .avatar-circle {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: var(--color-primary-light, #e0e7ff);
      color: var(--color-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: var(--font-size-sm);
    }
    .user-info {
      display: flex;
      flex-direction: column;
    }
    .user-name {
      font-weight: 600;
      color: var(--color-text-primary);
    }
    .user-email {
      font-size: var(--font-size-xs);
      color: var(--color-text-secondary);
    }
    .phone-text, .date-text {
      color: var(--color-text-secondary);
      font-size: var(--font-size-sm);
    }
    .roles-container {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .role-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      background: var(--color-surface-hover);
      color: var(--color-text-primary);
      border: 1px solid var(--color-border);

      &.badge-admin {
        background: #fee2e2;
        color: #b91c1c;
        border-color: #fca5a5;
      }
      &.badge-principal {
        background: #fef3c7;
        color: #b45309;
        border-color: #fde68a;
      }
      &.badge-teacher {
        background: #e0e7ff;
        color: #4338ca;
        border-color: #c7d2fe;
      }
      &.badge-accountant {
        background: #d1fae5;
        color: #047857;
        border-color: #a7f3d0;
      }
    }
  `]
})
export class UsersComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);

  readonly columns: TableColumn[] = [
    { key: 'user', header: 'User Account' },
    { key: 'phone', header: 'Phone' },
    { key: 'roles', header: 'Roles' },
    { key: 'status', header: 'Status' },
    { key: 'createdAt', header: 'Created At' },
    { key: 'actions', header: 'Actions', width: '80px' }
  ];

  users = signal<User[]>([]);
  loading = signal<boolean>(false);
  totalUsers = signal<number>(0);

  activeUsersCount = computed(() => this.users().filter(u => u.status === 'ACTIVE').length);
  invitedUsersCount = computed(() => this.users().filter(u => u.status === 'INVITED').length);
  suspendedUsersCount = computed(() => this.users().filter(u => u.status === 'SUSPENDED' || u.status === 'DEACTIVATED').length);

  searchQuery = '';
  selectedStatus = '';
  selectedRole = '';
  pageIndex = 0;
  pageSize = 25;

  get hasActiveFilters(): boolean {
    return !!this.searchQuery || !!this.selectedStatus || !!this.selectedRole;
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);

    const params: any = {
      page: this.pageIndex,
      size: this.pageSize
    };
    if (this.searchQuery) params.search = this.searchQuery;
    if (this.selectedStatus) params.status = this.selectedStatus;
    if (this.selectedRole) params.roleCode = this.selectedRole;

    this.userService.getUsers(params).subscribe({
      next: res => {
        this.loading.set(false);
        if (res?.data) {
          this.users.set(res.data.content || []);
          this.totalUsers.set(res.data.totalElements || 0);
        } else {
          this.useFallbackUsers();
        }
      },
      error: () => {
        this.loading.set(false);
        this.useFallbackUsers();
      }
    });
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.pageIndex = 0;
    this.loadUsers();
  }

  onFilterChange(): void {
    this.pageIndex = 0;
    this.loadUsers();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedStatus = '';
    this.selectedRole = '';
    this.pageIndex = 0;
    this.loadUsers();
  }

  onPageChange(event: any): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadUsers();
  }

  openCreateUserDialog(): void {
    const ref = this.dialog.open(CreateUserDialogComponent, {
      width: '560px',
      disableClose: true
    });

    ref.afterClosed().subscribe(created => {
      if (created) {
        this.loadUsers();
      }
    });
  }

  openAssignRolesDialog(user: User): void {
    const ref = this.dialog.open(AssignRolesDialogComponent, {
      width: '520px',
      data: { user }
    });

    ref.afterClosed().subscribe(updated => {
      if (updated) {
        this.loadUsers();
      }
    });
  }

  changeUserStatus(user: User, status: 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DEACTIVATED', reason?: string): void {
    this.userService.updateStatus(user.id, { status, reason }).subscribe({
      next: () => {
        this.notification.success(`Status for ${user.username} updated to ${status}.`);
        this.loadUsers();
      },
      error: err => {
        this.notification.error(err?.error?.message || 'Failed to update user status.');
      }
    });
  }

  confirmSuspendUser(user: User): void {
    const dialogData: ConfirmDialogData = {
      title: 'Suspend User Account',
      message: `Are you sure you want to suspend access for ${user.username} (${user.email})? The user will immediately be blocked from logging in.`,
      confirmLabel: 'Suspend Account',
      isDanger: true
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    ref.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.changeUserStatus(user, 'SUSPENDED', 'Administrative action');
      }
    });
  }

  confirmDeactivateUser(user: User): void {
    const dialogData: ConfirmDialogData = {
      title: 'Deactivate User Account',
      message: `Are you sure you want to permanently deactivate ${user.username}? This retains audit logs but disables institutional access.`,
      confirmLabel: 'Deactivate',
      isDanger: true
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    ref.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.changeUserStatus(user, 'DEACTIVATED', 'Administrative offboarding');
      }
    });
  }

  formatRoleName(code: string): string {
    return code.replace('ROLE_', '');
  }

  getRoleBadgeClass(code: string): string {
    switch (code) {
      case 'ROLE_ADMIN': return 'badge-admin';
      case 'ROLE_PRINCIPAL': return 'badge-principal';
      case 'ROLE_TEACHER': return 'badge-teacher';
      case 'ROLE_ACCOUNTANT': return 'badge-accountant';
      default: return '';
    }
  }

  private useFallbackUsers(): void {
    const fallbackList: User[] = [
      {
        id: 1,
        username: 'admin',
        email: 'admin@school.internal',
        phone: '9811001122',
        status: 'ACTIVE',
        roles: [{ id: 1, code: 'ROLE_ADMIN', name: 'School Administrator', permissions: [] }],
        permissions: ['USER_READ', 'USER_CREATE', 'USER_UPDATE'],
        createdAt: new Date().toISOString() as any
      },
      {
        id: 2,
        username: 'sharma_principal',
        email: 'principal@school.internal',
        phone: '9811002233',
        status: 'ACTIVE',
        roles: [{ id: 2, code: 'ROLE_PRINCIPAL', name: 'Principal / Headmaster', permissions: [] }],
        permissions: ['STUDENT_READ', 'STAFF_READ', 'ACADEMICS_WRITE'],
        createdAt: new Date().toISOString() as any
      },
      {
        id: 3,
        username: 'verma_teacher',
        email: 'r.verma@school.internal',
        phone: '9811003344',
        status: 'ACTIVE',
        roles: [{ id: 3, code: 'ROLE_TEACHER', name: 'Faculty / Teacher', permissions: [] }],
        permissions: ['STUDENT_READ', 'ATTENDANCE_MARK', 'EXAM_MARKS_ENTRY'],
        createdAt: new Date().toISOString() as any
      },
      {
        id: 4,
        username: 'gupta_accounts',
        email: 'accounts@school.internal',
        phone: '9811004455',
        status: 'ACTIVE',
        roles: [{ id: 4, code: 'ROLE_ACCOUNTANT', name: 'Accountant', permissions: [] }],
        permissions: ['FEE_READ', 'FEE_COLLECT'],
        createdAt: new Date().toISOString() as any
      },
      {
        id: 5,
        username: 'new_teacher_invite',
        email: 'm.sinha@school.internal',
        phone: '9811005566',
        status: 'INVITED',
        roles: [{ id: 3, code: 'ROLE_TEACHER', name: 'Faculty / Teacher', permissions: [] }],
        permissions: [],
        createdAt: new Date().toISOString() as any
      }
    ];

    let filtered = fallbackList;
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(u => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    if (this.selectedStatus) {
      filtered = filtered.filter(u => u.status === this.selectedStatus);
    }
    if (this.selectedRole) {
      filtered = filtered.filter(u => u.roles.some(r => r.code === this.selectedRole));
    }

    this.users.set(filtered);
    this.totalUsers.set(filtered.length);
  }
}
