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

import { StudentService } from '../../core/services/student.service';
import { AcademicService } from '../../core/services/academic.service';
import { NotificationService } from '../../core/services/notification.service';
import { StudentDto, StudentStatus } from '../../core/models/student.model';
import { SchoolClass, Section } from '../../core/models/academic.model';
import { EnrollStudentDialogComponent } from './components/enroll-student-dialog/enroll-student-dialog.component';
import { StudentDetailDialogComponent } from './components/student-detail-dialog/student-detail-dialog.component';

@Component({
  selector: 'app-students',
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
    <div class="students-page">
      <app-page-header
        title="Student Directory & Admissions"
        subtitle="CBSE roster management, APAAR / PEN identifiers, guardian mapping, and 360° student lifecycle"
      >
        <div actions class="header-actions">
          <button mat-flat-button color="primary" (click)="openEnrollDialog()">
            <mat-icon>person_add</mat-icon>
            <span>Enroll Student</span>
          </button>
        </div>
      </app-page-header>

      <!-- KPI METRICS ROW -->
      <div class="metrics-grid">
        <app-stat-card
          title="Total Roster"
          [value]="totalStudents()"
          icon="people"
          trend="+12%"
          [trendPositive]="true"
        ></app-stat-card>
        <app-stat-card
          title="Active Students"
          [value]="activeCount()"
          icon="how_to_reg"
        ></app-stat-card>
        <app-stat-card
          title="Transferred / Inactive"
          [value]="inactiveCount()"
          icon="person_off"
        ></app-stat-card>
        <app-stat-card
          title="Govt Verified (APAAR/PEN)"
          [value]="apaarCount()"
          icon="verified"
        ></app-stat-card>
      </div>

      <!-- FILTER & SEARCH TOOLBAR -->
      <div class="filter-card">
        <div class="search-box">
          <app-search-input
            placeholder="Search by student name, admission number, roll no, or APAAR ID..."
            (search)="onSearch($event)"
          ></app-search-input>
        </div>

        <div class="filter-controls">
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Class</mat-label>
            <mat-select [(ngModel)]="selectedClassId" (selectionChange)="onClassFilterChange()">
              <mat-option [value]="null">All Classes</mat-option>
              <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field" *ngIf="selectedClassId">
            <mat-label>Section</mat-label>
            <mat-select [(ngModel)]="selectedSectionId" (selectionChange)="loadStudents()">
              <mat-option [value]="null">All Sections</mat-option>
              <mat-option *ngFor="let s of sections()" [value]="s.id">{{ s.name }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Status</mat-label>
            <mat-select [(ngModel)]="selectedStatus" (selectionChange)="loadStudents()">
              <mat-option [value]="null">All Statuses</mat-option>
              <mat-option *ngFor="let st of statuses" [value]="st">{{ st }}</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- TABLE CONTAINER -->
      <div class="table-container">
        <div class="loading-overlay" *ngIf="isLoading()">
          <app-loading-spinner message="Loading student records..."></app-loading-spinner>
        </div>

        <div class="empty-wrap" *ngIf="!isLoading() && students().length === 0">
          <app-empty-state
            icon="people_outline"
            title="No Students Found"
            description="No student records match the specified filters or search query."
            actionLabel="Enroll First Student"
            actionIcon="person_add"
            (action)="openEnrollDialog()"
          ></app-empty-state>
        </div>

        <table class="custom-table" *ngIf="!isLoading() && students().length > 0">
          <thead>
            <tr>
              <th>Adm No</th>
              <th>Student Details</th>
              <th>Class & Section</th>
              <th>Roll No</th>
              <th>Category & Gender</th>
              <th>Govt Identifiers</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let student of students()">
              <td>
                <span class="adm-pill">{{ student.admissionNumber }}</span>
              </td>
              <td>
                <div class="student-cell" (click)="openDetailDialog(student.id)">
                  <div class="avatar">{{ student.fullName | initials }}</div>
                  <div class="name-info">
                    <span class="full-name">{{ student.fullName }}</span>
                    <span class="dob">DOB: {{ student.dateOfBirth | dateFormat:'mediumDate' }}</span>
                  </div>
                </div>
              </td>
              <td>
                <span class="class-badge">{{ student.className }} - {{ student.sectionName }}</span>
              </td>
              <td>
                <span class="roll-val">{{ student.rollNumber || '—' }}</span>
              </td>
              <td>
                <div class="category-cell">
                  <span class="cat-pill">{{ student.category }}</span>
                  <span class="gender-sub">{{ student.gender }}</span>
                </div>
              </td>
              <td>
                <div class="identifiers-cell">
                  <span class="id-tag" *ngIf="student.apaarId" matTooltip="APAAR ID: {{ student.apaarId }}">
                    <mat-icon>tag</mat-icon> APAAR
                  </span>
                  <span class="id-tag" *ngIf="student.penNumber" matTooltip="PEN: {{ student.penNumber }}">
                    <mat-icon>school</mat-icon> PEN
                  </span>
                  <span class="id-tag none" *ngIf="!student.apaarId && !student.penNumber">
                    Pending
                  </span>
                </div>
              </td>
              <td>
                <app-status-badge [status]="student.status"></app-status-badge>
              </td>
              <td class="text-right">
                <button mat-icon-button [matMenuTriggerFor]="actionMenu" [matMenuTriggerData]="{ student: student }">
                  <mat-icon>more_vert</mat-icon>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- ACTIONS MENU -->
        <mat-menu #actionMenu="matMenu">
          <ng-template matMenuContent let-student="student">
            <button mat-menu-item (click)="openDetailDialog(student.id)">
              <mat-icon>visibility</mat-icon>
              <span>View 360° Profile</span>
            </button>
            <button mat-menu-item (click)="changeStudentStatus(student, 'ACTIVE')" *ngIf="student.status !== 'ACTIVE'">
              <mat-icon>check_circle</mat-icon>
              <span>Mark as Active</span>
            </button>
            <button mat-menu-item (click)="changeStudentStatus(student, 'TRANSFERRED')" *ngIf="student.status === 'ACTIVE'">
              <mat-icon>swap_horiz</mat-icon>
              <span>Issue Transfer (TC)</span>
            </button>
            <button mat-menu-item (click)="changeStudentStatus(student, 'SUSPENDED')" *ngIf="student.status === 'ACTIVE'">
              <mat-icon>pause_circle</mat-icon>
              <span>Suspend</span>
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
  `,
  styles: [`
    .students-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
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
      width: 160px;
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
      position: relative;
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
    .adm-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 6px;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #dbeafe;
    }
    .student-cell {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
    }
    .student-cell:hover .full-name {
      color: #2563eb;
      text-decoration: underline;
    }
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #60a5fa, #2563eb);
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
    .dob {
      font-size: 0.75rem;
      color: #64748b;
    }
    .class-badge {
      font-weight: 600;
      color: #334155;
    }
    .roll-val {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: #475569;
    }
    .category-cell {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .cat-pill {
      font-size: 0.75rem;
      font-weight: 600;
      color: #475569;
    }
    .gender-sub {
      font-size: 0.6875rem;
      color: #94a3b8;
    }
    .identifiers-cell {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .id-tag {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 0.6875rem;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 4px;
      background: #f0fdf4;
      color: #166534;
      border: 1px solid #bbf7d0;
    }
    .id-tag mat-icon {
      font-size: 13px;
      width: 13px;
      height: 13px;
    }
    .id-tag.none {
      background: #fef2f2;
      color: #991b1b;
      border-color: #fecaca;
    }
    .text-right {
      text-align: right;
    }
  `]
})
export class StudentsComponent implements OnInit {
  private studentService = inject(StudentService);
  private academicService = inject(AcademicService);
  private dialog = inject(MatDialog);
  private notify = inject(NotificationService);

  isLoading = signal(true);
  students = signal<StudentDto[]>([]);
  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);

  selectedClassId: number | null = null;
  selectedSectionId: number | null = null;
  selectedStatus: StudentStatus | null = null;
  searchQuery = '';

  currentPage = 0;
  pageSize = 25;
  totalElements = signal(0);

  statuses = Object.values(StudentStatus);

  // Computed metrics
  totalStudents = computed(() => this.totalElements());
  activeCount = computed(() => this.students().filter(s => s.status === StudentStatus.ACTIVE).length);
  inactiveCount = computed(() => this.students().filter(s => s.status !== StudentStatus.ACTIVE).length);
  apaarCount = computed(() => this.students().filter(s => s.apaarId || s.penNumber).length);

  ngOnInit(): void {
    this.loadFilterMetadata();
    this.loadStudents();
  }

  private loadFilterMetadata(): void {
    this.academicService.getClasses().subscribe({
      next: (res) => {
        if (res.success) {
          this.classes.set(res.data);
        }
      }
    });
  }

  onClassFilterChange(): void {
    this.selectedSectionId = null;
    if (this.selectedClassId) {
      this.academicService.getSectionsByClass(this.selectedClassId).subscribe({
        next: (res) => {
          if (res.success) {
            this.sections.set(res.data);
          }
        }
      });
    } else {
      this.sections.set([]);
    }
    this.loadStudents();
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.currentPage = 0;
    this.loadStudents();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadStudents();
  }

  loadStudents(): void {
    this.isLoading.set(true);
    this.studentService.searchStudents({
      classId: this.selectedClassId || undefined,
      sectionId: this.selectedSectionId || undefined,
      status: this.selectedStatus || undefined,
      search: this.searchQuery || undefined,
      page: this.currentPage,
      size: this.pageSize
    }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success && res.data) {
          this.students.set(res.data.content);
          this.totalElements.set(res.data.totalElements);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.notify.error(err.error?.message || 'Failed to load students');
      }
    });
  }

  openEnrollDialog(): void {
    const dialogRef = this.dialog.open(EnrollStudentDialogComponent, {
      width: '720px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((enrolled) => {
      if (enrolled) {
        this.loadStudents();
      }
    });
  }

  openDetailDialog(studentId: number): void {
    this.dialog.open(StudentDetailDialogComponent, {
      width: '740px',
      data: { studentId }
    });
  }

  changeStudentStatus(student: StudentDto, newStatus: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Change Student Status',
        message: `Are you sure you want to change the status of ${student.fullName} (${student.admissionNumber}) to ${newStatus}?`,
        confirmText: 'Confirm Update',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.studentService.updateStatus(student.id, newStatus as StudentStatus).subscribe({
          next: (res) => {
            if (res.success) {
              this.notify.success(`Status updated to ${newStatus}`);
              this.loadStudents();
            }
          },
          error: (err) => {
            this.notify.error(err.error?.message || 'Failed to update student status');
          }
        });
      }
    });
  }
}
