import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

import { StaffService } from '../../core/services/staff.service';
import { NotificationService } from '../../core/services/notification.service';
import { StaffDto, TeacherAllocationDto, Department, StaffStatus } from '../../core/models/staff.model';
import { CreateStaffDialogComponent } from './components/create-staff-dialog/create-staff-dialog.component';
import { TeacherAllocationDialogComponent } from './components/teacher-allocation-dialog/teacher-allocation-dialog.component';

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDialogModule,
    MatTooltipModule,
    MatTabsModule,
    MatPaginatorModule,
    PageHeaderComponent,
    StatCardComponent,
    StatusBadgeComponent,
    SearchInputComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    InitialsPipe,
    DateFormatPipe
  ],
  template: `
    <div class="staff-page">
      <app-page-header
        title="Staff & Faculty Management"
        subtitle="Institutional staff directory, designations, and academic class/subject allocations"
      >
        <div actions class="header-actions">
          <button mat-stroked-button (click)="openAssignTeacherDialog()">
            <mat-icon>assignment_ind</mat-icon>
            <span>Assign Teacher</span>
          </button>
          <button mat-flat-button color="primary" (click)="openCreateStaffDialog()">
            <mat-icon>person_add</mat-icon>
            <span>Onboard Staff</span>
          </button>
        </div>
      </app-page-header>

      <!-- KPI METRICS ROW -->
      <div class="metrics-grid">
        <app-stat-card
          title="Total Staff"
          [value]="totalStaff()"
          icon="badge"
          trend="+5%"
          [trendPositive]="true"
        ></app-stat-card>
        <app-stat-card
          title="Teaching Faculty"
          [value]="facultyCount()"
          icon="school"
        ></app-stat-card>
        <app-stat-card
          title="Admin & Operations"
          [value]="adminCount()"
          icon="business_center"
        ></app-stat-card>
        <app-stat-card
          title="Active Ratio"
          [value]="activeCount()"
          icon="verified"
        ></app-stat-card>
      </div>

      <!-- TABS SECTION -->
      <mat-tab-group animationDuration="200ms" class="custom-tabs">
        <!-- TAB 1: STAFF DIRECTORY -->
        <mat-tab label="Staff Directory">
          <div class="tab-body">
            <!-- FILTER TOOLBAR -->
            <div class="filter-card">
              <div class="search-box">
                <app-search-input
                  placeholder="Search by staff name, code, designation, or email..."
                  (search)="onSearch($event)"
                ></app-search-input>
              </div>

              <div class="filter-controls">
                <mat-form-field appearance="outline" class="filter-field">
                  <mat-label>Department</mat-label>
                  <mat-select [(ngModel)]="selectedDepartment" (selectionChange)="loadStaff()">
                    <mat-option [value]="null">All Departments</mat-option>
                    <mat-option *ngFor="let dep of departments" [value]="dep">{{ dep }}</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="filter-field">
                  <mat-label>Status</mat-label>
                  <mat-select [(ngModel)]="selectedStatus" (selectionChange)="loadStaff()">
                    <mat-option [value]="null">All Statuses</mat-option>
                    <mat-option *ngFor="let st of statuses" [value]="st">{{ st }}</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
            </div>

            <!-- TABLE CONTAINER -->
            <div class="table-container">
              <div class="loading-overlay" *ngIf="isLoading()">
                <app-loading-spinner message="Loading staff directory..."></app-loading-spinner>
              </div>

              <div class="empty-wrap" *ngIf="!isLoading() && staffMembers().length === 0">
                <app-empty-state
                  icon="badge"
                  title="No Staff Records Found"
                  description="No employees match your search criteria or selected filters."
                  actionLabel="Onboard First Staff Member"
                  actionIcon="person_add"
                  (action)="openCreateStaffDialog()"
                ></app-empty-state>
              </div>

              <table class="custom-table" *ngIf="!isLoading() && staffMembers().length > 0">
                <thead>
                  <tr>
                    <th>Emp Code</th>
                    <th>Employee Details</th>
                    <th>Department</th>
                    <th>Employment Type</th>
                    <th>Contact Info</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let staff of staffMembers()">
                    <td>
                      <span class="code-pill">{{ staff.employeeCode }}</span>
                    </td>
                    <td>
                      <div class="staff-cell">
                        <div class="avatar">{{ staff.fullName | initials }}</div>
                        <div class="name-info">
                          <span class="full-name">{{ staff.fullName }}</span>
                          <span class="designation">{{ staff.designation }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="dept-badge">{{ staff.department }}</span>
                    </td>
                    <td>
                      <span class="type-pill">{{ staff.employmentType }}</span>
                    </td>
                    <td>
                      <div class="contact-info">
                        <span class="phone">{{ staff.phone }}</span>
                        <span class="email">{{ staff.email }}</span>
                      </div>
                    </td>
                    <td>
                      <span class="date-val">{{ staff.joiningDate | dateFormat:'mediumDate' }}</span>
                    </td>
                    <td>
                      <app-status-badge [status]="staff.status"></app-status-badge>
                    </td>
                    <td class="text-right">
                      <button mat-icon-button [matMenuTriggerFor]="actionMenu" [matMenuTriggerData]="{ staff: staff }">
                        <mat-icon>more_vert</mat-icon>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              <!-- ACTIONS MENU -->
              <mat-menu #actionMenu="matMenu">
                <ng-template matMenuContent let-staff="staff">
                  <button mat-menu-item (click)="openAssignTeacherDialog(staff.id)" *ngIf="staff.department === 'ACADEMICS'">
                    <mat-icon>assignment_ind</mat-icon>
                    <span>Assign Class / Subject</span>
                  </button>
                  <button mat-menu-item (click)="changeStaffStatus(staff, 'ACTIVE')" *ngIf="staff.status !== 'ACTIVE'">
                    <mat-icon>check_circle</mat-icon>
                    <span>Mark as Active</span>
                  </button>
                  <button mat-menu-item (click)="changeStaffStatus(staff, 'ON_LEAVE')" *ngIf="staff.status === 'ACTIVE'">
                    <mat-icon>beach_access</mat-icon>
                    <span>Mark On Leave</span>
                  </button>
                  <button mat-menu-item (click)="changeStaffStatus(staff, 'RESIGNED')" *ngIf="staff.status === 'ACTIVE'">
                    <mat-icon>logout</mat-icon>
                    <span>Record Resignation</span>
                  </button>
                </ng-template>
              </mat-menu>

              <mat-paginator
                *ngIf="totalElements() > 0"
                [length]="totalElements()"
                [pageSize]="pageSize"
                [pageSizeOptions]="[10, 25, 50]"
                (page)="onPageChange($event)"
              ></mat-paginator>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 2: TEACHER ALLOCATIONS -->
        <mat-tab label="Teaching Allocations">
          <div class="tab-body">
            <div class="table-container">
              <div class="table-toolbar">
                <div class="toolbar-title">
                  <h3>Subject & Class Teacher Mappings</h3>
                  <p>Current academic year faculty allocations across classes and sections</p>
                </div>
                <button mat-flat-button color="primary" (click)="openAssignTeacherDialog()">
                  <mat-icon>add</mat-icon>
                  <span>New Allocation</span>
                </button>
              </div>

              <div class="empty-wrap" *ngIf="allocations().length === 0">
                <app-empty-state
                  icon="assignment_late"
                  title="No Teaching Allocations"
                  description="No class teacher or subject assignments configured yet."
                  actionLabel="Assign First Allocation"
                  actionIcon="add"
                  (action)="openAssignTeacherDialog()"
                ></app-empty-state>
              </div>

              <table class="custom-table" *ngIf="allocations().length > 0">
                <thead>
                  <tr>
                    <th>Teacher Name</th>
                    <th>Code</th>
                    <th>Class & Section</th>
                    <th>Subject</th>
                    <th>Role</th>
                    <th>Periods / Wk</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let alloc of allocations()">
                    <td>
                      <span class="full-name">{{ alloc.teacherName }}</span>
                    </td>
                    <td>
                      <span class="code-pill">{{ alloc.teacherCode }}</span>
                    </td>
                    <td>
                      <span class="class-badge">{{ alloc.className }} - {{ alloc.sectionName }}</span>
                    </td>
                    <td>
                      <span class="sub-val">{{ alloc.subjectName || 'Homeroom' }}</span>
                    </td>
                    <td>
                      <span class="role-pill" [class.class-teacher]="alloc.isClassTeacher">
                        <mat-icon>{{ alloc.isClassTeacher ? 'star' : 'menu_book' }}</mat-icon>
                        <span>{{ alloc.isClassTeacher ? 'Class Teacher' : 'Subject Teacher' }}</span>
                      </span>
                    </td>
                    <td>
                      <span class="periods-val">{{ alloc.periodsPerWeek }} periods</span>
                    </td>
                    <td class="text-right">
                      <button mat-icon-button color="warn" (click)="removeAllocation(alloc)">
                        <mat-icon>delete_outline</mat-icon>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .staff-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .header-actions {
      display: flex;
      gap: 12px;
    }
    .custom-tabs {
      background: transparent;
    }
    .tab-body {
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .filter-card {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px 20px;
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .search-box {
      flex: 1;
      min-width: 280px;
    }
    .filter-controls {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .filter-field {
      width: 170px;
    }
    .filter-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none;
    }
    .table-container {
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .table-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
    }
    .toolbar-title h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #0f172a;
    }
    .toolbar-title p {
      margin: 2px 0 0 0;
      font-size: 0.8125rem;
      color: #64748b;
    }
    .loading-overlay {
      padding: 48px;
      display: flex;
      justify-content: center;
    }
    .custom-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .custom-table th {
      padding: 14px 18px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
    }
    .custom-table td {
      padding: 12px 18px;
      font-size: 0.875rem;
      color: #1e293b;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    .custom-table tr:hover td {
      background-color: #f8fafc;
    }
    .code-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 6px;
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #e2e8f0;
    }
    .staff-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #ffffff;
      font-size: 0.8125rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .name-info {
      display: flex;
      flex-direction: column;
    }
    .full-name {
      font-weight: 600;
      color: #0f172a;
    }
    .designation {
      font-size: 0.75rem;
      color: #64748b;
    }
    .dept-badge {
      font-weight: 600;
      color: #475569;
    }
    .type-pill {
      font-size: 0.75rem;
      font-weight: 500;
      padding: 2px 8px;
      border-radius: 12px;
      background: #f1f5f9;
      color: #475569;
    }
    .contact-info {
      display: flex;
      flex-direction: column;
      font-size: 0.8125rem;
    }
    .phone {
      color: #0f172a;
      font-weight: 500;
    }
    .email {
      font-size: 0.75rem;
      color: #64748b;
    }
    .date-val {
      font-size: 0.8125rem;
      color: #64748b;
    }
    .role-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 12px;
      background: #eff6ff;
      color: #1d4ed8;
    }
    .role-pill.class-teacher {
      background: #fef3c7;
      color: #b45309;
    }
    .role-pill mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }
    .class-badge {
      font-weight: 600;
      color: #334155;
    }
    .sub-val {
      font-weight: 500;
      color: #0f172a;
    }
    .periods-val {
      font-size: 0.8125rem;
      color: #64748b;
    }
    .text-right {
      text-align: right;
    }
  `]
})
export class StaffComponent implements OnInit {
  private staffService = inject(StaffService);
  private dialog = inject(MatDialog);
  private notify = inject(NotificationService);

  isLoading = signal(true);
  staffMembers = signal<StaffDto[]>([]);
  allocations = signal<TeacherAllocationDto[]>([]);

  selectedDepartment: Department | null = null;
  selectedStatus: StaffStatus | null = null;
  searchQuery = '';

  currentPage = 0;
  pageSize = 25;
  totalElements = signal(0);

  departments = Object.values(Department);
  statuses = Object.values(StaffStatus);

  // Computed metrics
  totalStaff = computed(() => this.totalElements());
  facultyCount = computed(() => this.staffMembers().filter(s => s.department === Department.ACADEMICS).length);
  adminCount = computed(() => this.staffMembers().filter(s => s.department !== Department.ACADEMICS).length);
  activeCount = computed(() => this.staffMembers().filter(s => s.status === StaffStatus.ACTIVE).length);

  ngOnInit(): void {
    this.loadStaff();
    this.loadAllocations();
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.currentPage = 0;
    this.loadStaff();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadStaff();
  }

  loadStaff(): void {
    this.isLoading.set(true);
    this.staffService.searchStaff({
      department: this.selectedDepartment || undefined,
      status: this.selectedStatus || undefined,
      search: this.searchQuery || undefined,
      page: this.currentPage,
      size: this.pageSize
    }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success && res.data) {
          this.staffMembers.set(res.data.content);
          this.totalElements.set(res.data.totalElements);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.notify.error(err.error?.message || 'Failed to load staff records');
      }
    });
  }

  loadAllocations(): void {
    // Collect allocations by querying each academic teacher or first active teachers
    // In our backend, /staff/{id}/allocations returns allocations for a teacher.
    // We can also load allocations dynamically when browsing.
    this.staffService.searchStaff({ department: Department.ACADEMICS, size: 50 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const allocList: TeacherAllocationDto[] = [];
          const teachers = res.data.content;
          let pending = teachers.length;
          if (pending === 0) return;
          teachers.forEach(t => {
            this.staffService.getAllocations(t.id).subscribe({
              next: (allocRes) => {
                if (allocRes.success && allocRes.data) {
                  allocList.push(...allocRes.data);
                }
                pending--;
                if (pending === 0) {
                  this.allocations.set(allocList);
                }
              },
              error: () => {
                pending--;
                if (pending === 0) {
                  this.allocations.set(allocList);
                }
              }
            });
          });
        }
      }
    });
  }

  openCreateStaffDialog(): void {
    const dialogRef = this.dialog.open(CreateStaffDialogComponent, {
      width: '720px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((created) => {
      if (created) {
        this.loadStaff();
      }
    });
  }

  openAssignTeacherDialog(teacherId?: number): void {
    const dialogRef = this.dialog.open(TeacherAllocationDialogComponent, {
      width: '600px',
      data: { teacherId }
    });

    dialogRef.afterClosed().subscribe((assigned) => {
      if (assigned) {
        this.loadAllocations();
      }
    });
  }

  changeStaffStatus(staff: StaffDto, newStatus: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Change Staff Status',
        message: `Are you sure you want to change the status of ${staff.fullName} (${staff.employeeCode}) to ${newStatus}?`,
        confirmText: 'Confirm Status',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.staffService.updateStatus(staff.id, newStatus as StaffStatus).subscribe({
          next: (res) => {
            if (res.success) {
              this.notify.success(`Status updated to ${newStatus}`);
              this.loadStaff();
            }
          },
          error: (err) => {
            this.notify.error(err.error?.message || 'Failed to update staff status');
          }
        });
      }
    });
  }

  removeAllocation(alloc: TeacherAllocationDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Remove Teaching Allocation',
        message: `Remove allocation for ${alloc.teacherName} in ${alloc.className} - ${alloc.sectionName} (${alloc.subjectName || 'Class Teacher'})?`,
        confirmText: 'Remove Allocation',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.staffService.removeAllocation(alloc.id).subscribe({
          next: (res) => {
            if (res.success) {
              this.notify.success('Allocation removed successfully');
              this.loadAllocations();
            }
          },
          error: (err) => {
            this.notify.error(err.error?.message || 'Failed to remove allocation');
          }
        });
      }
    });
  }
}
