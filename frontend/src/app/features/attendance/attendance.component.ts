import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

import { AttendanceService } from '../../core/services/attendance.service';
import { AcademicService } from '../../core/services/academic.service';
import { StudentService } from '../../core/services/student.service';
import { StaffService } from '../../core/services/staff.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  AttendanceStatus,
  StaffAttendanceStatus,
  StudentAttendanceDto,
  StudentAttendanceItemDto,
  AttendanceSummaryDto,
  StudentAttendanceStatsDto,
  StaffAttendanceDto
} from '../../core/models/attendance.model';
import { SchoolClass, Section } from '../../core/models/academic.model';
import { StudentDto } from '../../core/models/student.model';
import { StaffDto } from '../../core/models/staff.model';

interface StudentRosterRow {
  student: StudentDto;
  status: AttendanceStatus;
  remarks: string;
}

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTabsModule,
    MatTooltipModule,
    PageHeaderComponent,
    StatCardComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    InitialsPipe,
    DateFormatPipe
  ],
  template: `
    <div class="attendance-page">
      <app-page-header
        title="Daily Attendance Operations"
        subtitle="Section daily attendance register, rapid bulk status entry, student percentage tracker, and staff register"
      >
        <div actions class="header-actions">
          <button mat-stroked-button (click)="markAllPresent()" [disabled]="roster().length === 0">
            <mat-icon>done_all</mat-icon>
            <span>Mark All Present</span>
          </button>
          <button mat-flat-button color="primary" (click)="saveSectionAttendance()" [disabled]="roster().length === 0 || isSaving()">
            <mat-icon>{{ isSaving() ? 'hourglass_top' : 'save' }}</mat-icon>
            <span>{{ isSaving() ? 'Saving...' : 'Save Attendance' }}</span>
          </button>
        </div>
      </app-page-header>

      <!-- KPI METRICS SUMMARY -->
      <div class="metrics-grid">
        <app-stat-card
          title="Section Headcount"
          [value]="totalStudents()"
          icon="groups"
        ></app-stat-card>
        <app-stat-card
          title="Present Count"
          [value]="presentCount()"
          icon="check_circle"
        ></app-stat-card>
        <app-stat-card
          title="Absent Count"
          [value]="absentCount()"
          icon="cancel"
        ></app-stat-card>
        <app-stat-card
          title="Attendance Rate"
          [value]="attendanceRate() + '%'"
          icon="analytics"
          [trend]="attendanceRate() >= 85 ? 'Healthy' : 'Needs Attention'"
          [trendPositive]="attendanceRate() >= 85"
        ></app-stat-card>
      </div>

      <!-- TABS: REGISTER, ANALYTICS, STAFF -->
      <mat-tab-group animationDuration="200ms" class="custom-tabs">
        <!-- TAB 1: SECTION REGISTER -->
        <mat-tab label="Class Register">
          <div class="tab-body">
            <!-- CONTROLS ROW -->
            <div class="control-card">
              <div class="filter-controls">
                <mat-form-field appearance="outline" class="select-field">
                  <mat-label>Class</mat-label>
                  <mat-select [(ngModel)]="selectedClassId" (selectionChange)="onClassChange()">
                    <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="select-field">
                  <mat-label>Section</mat-label>
                  <mat-select [(ngModel)]="selectedSectionId" (selectionChange)="loadSectionRoster()">
                    <mat-option *ngFor="let s of sections()" [value]="s.id">{{ s.name }}</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="select-field date-field">
                  <mat-label>Attendance Date</mat-label>
                  <input matInput [matDatepicker]="picker" [(ngModel)]="selectedDate" (dateChange)="loadSectionRoster()" />
                  <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
                  <mat-datepicker #picker></mat-datepicker>
                </mat-form-field>
              </div>

              <div class="quick-stats-pill" *ngIf="roster().length > 0">
                <span class="stat-tag present">{{ presentCount() }} P</span>
                <span class="stat-tag absent">{{ absentCount() }} A</span>
                <span class="stat-tag late">{{ lateCount() }} L</span>
                <span class="stat-tag excused">{{ excusedCount() }} E</span>
              </div>
            </div>

            <!-- ATTENDANCE TABLE -->
            <div class="table-container">
              <div class="loading-overlay" *ngIf="isLoading()">
                <app-loading-spinner message="Loading section register..."></app-loading-spinner>
              </div>

              <div class="empty-wrap" *ngIf="!isLoading() && roster().length === 0">
                <app-empty-state
                  icon="people_outline"
                  title="No Students Enrolled"
                  description="No active students found in this class section to mark attendance."
                ></app-empty-state>
              </div>

              <table class="custom-table" *ngIf="!isLoading() && roster().length > 0">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Adm No</th>
                    <th>Student Name</th>
                    <th>Status Selector</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let row of roster(); let i = index">
                    <td>
                      <span class="roll-val">{{ row.student.rollNumber || (i + 1) }}</span>
                    </td>
                    <td>
                      <span class="adm-pill">{{ row.student.admissionNumber }}</span>
                    </td>
                    <td>
                      <div class="student-cell">
                        <div class="avatar">{{ row.student.fullName | initials }}</div>
                        <span class="full-name">{{ row.student.fullName }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="status-button-group">
                        <button
                          type="button"
                          class="status-btn p"
                          [class.active]="row.status === 'PRESENT'"
                          (click)="row.status = attendanceStatuses.PRESENT"
                        >
                          P
                        </button>
                        <button
                          type="button"
                          class="status-btn a"
                          [class.active]="row.status === 'ABSENT'"
                          (click)="row.status = attendanceStatuses.ABSENT"
                        >
                          A
                        </button>
                        <button
                          type="button"
                          class="status-btn l"
                          [class.active]="row.status === 'LATE'"
                          (click)="row.status = attendanceStatuses.LATE"
                        >
                          L
                        </button>
                        <button
                          type="button"
                          class="status-btn hd"
                          [class.active]="row.status === 'HALF_DAY'"
                          (click)="row.status = attendanceStatuses.HALF_DAY"
                        >
                          HD
                        </button>
                        <button
                          type="button"
                          class="status-btn e"
                          [class.active]="row.status === 'EXCUSED'"
                          (click)="row.status = attendanceStatuses.EXCUSED"
                        >
                          E
                        </button>
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        class="remark-input"
                        placeholder="Optional note (e.g. sick leave, bus delay)..."
                        [(ngModel)]="row.remarks"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>

              <div class="table-footer" *ngIf="roster().length > 0">
                <span>Total: <strong>{{ roster().length }}</strong> students listed for {{ selectedDate | dateFormat:'mediumDate' }}</span>
                <button mat-flat-button color="primary" (click)="saveSectionAttendance()" [disabled]="isSaving()">
                  <mat-icon>{{ isSaving() ? 'hourglass_top' : 'save' }}</mat-icon>
                  <span>{{ isSaving() ? 'Saving...' : 'Submit & Save Register' }}</span>
                </button>
              </div>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 2: STUDENT ATTENDANCE ANALYTICS -->
        <mat-tab label="Student Attendance Tracker">
          <div class="tab-body">
            <div class="control-card">
              <mat-form-field appearance="outline" class="select-field wide">
                <mat-label>Select Student</mat-label>
                <mat-select [(ngModel)]="analyticsStudentId" (selectionChange)="loadStudentStats()">
                  <mat-option *ngFor="let s of allStudents()" [value]="s.id">
                    {{ s.fullName }} ({{ s.admissionNumber }}) - {{ s.className }} {{ s.sectionName }}
                  </mat-option>
                </mat-select>
              </mat-form-field>
            </div>

            <div class="analytics-wrap" *ngIf="studentStats()">
              <div class="stats-cards-grid">
                <div class="stat-box primary">
                  <span class="box-val">{{ studentStats()!.attendancePercentage }}%</span>
                  <span class="box-lbl">Overall Attendance Percentage</span>
                </div>
                <div class="stat-box success">
                  <span class="box-val">{{ studentStats()!.presentDays }}</span>
                  <span class="box-lbl">Days Present</span>
                </div>
                <div class="stat-box danger">
                  <span class="box-val">{{ studentStats()!.absentDays }}</span>
                  <span class="box-lbl">Days Absent</span>
                </div>
                <div class="stat-box warning">
                  <span class="box-val">{{ studentStats()!.lateDays }}</span>
                  <span class="box-lbl">Days Late</span>
                </div>
              </div>

              <!-- RECENT TIMELINE -->
              <div class="history-card">
                <h3 class="card-title">Recent 30 Days Log</h3>
                <table class="custom-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Remarks</th>
                      <th>Recorded By</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let log of studentStats()!.recentHistory">
                      <td>{{ log.attendanceDate | dateFormat:'mediumDate' }}</td>
                      <td>
                        <app-status-badge [status]="log.status"></app-status-badge>
                      </td>
                      <td>{{ log.remarks || '—' }}</td>
                      <td>{{ log.markedByUsername || 'system' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 3: STAFF DAILY REGISTER -->
        <mat-tab label="Staff Daily Register">
          <div class="tab-body">
            <div class="control-card">
              <mat-form-field appearance="outline" class="select-field date-field">
                <mat-label>Staff Attendance Date</mat-label>
                <input matInput [matDatepicker]="staffPicker" [(ngModel)]="staffDate" (dateChange)="loadStaffAttendance()" />
                <mat-datepicker-toggle matIconSuffix [for]="staffPicker"></mat-datepicker-toggle>
                <mat-datepicker #staffPicker></mat-datepicker>
              </mat-form-field>
            </div>

            <div class="table-container">
              <div class="empty-wrap" *ngIf="staffRecords().length === 0">
                <app-empty-state
                  icon="badge"
                  title="No Staff Attendance Records"
                  description="No staff attendance recorded for the selected date."
                ></app-empty-state>
              </div>

              <table class="custom-table" *ngIf="staffRecords().length > 0">
                <thead>
                  <tr>
                    <th>Emp Code</th>
                    <th>Staff Name</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>In Time</th>
                    <th>Out Time</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let staff of staffRecords()">
                    <td><span class="adm-pill">{{ staff.employeeCode }}</span></td>
                    <td><span class="full-name">{{ staff.staffName }}</span></td>
                    <td>{{ staff.department }}</td>
                    <td>{{ staff.designation }}</td>
                    <td>
                      <app-status-badge [status]="staff.status"></app-status-badge>
                    </td>
                    <td>{{ staff.checkInTime || '—' }}</td>
                    <td>{{ staff.checkOutTime || '—' }}</td>
                    <td>{{ staff.remarks || '—' }}</td>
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
    .attendance-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .header-actions {
      display: flex;
      gap: 12px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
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
    .control-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      padding: 16px 20px;
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .filter-controls {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .select-field {
      width: 170px;
    }
    .select-field.date-field {
      width: 190px;
    }
    .select-field.wide {
      width: 380px;
    }
    .select-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none;
    }
    .quick-stats-pill {
      display: flex;
      gap: 8px;
    }
    .stat-tag {
      font-size: 0.8125rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 16px;
    }
    .stat-tag.present {
      background: #dcfce7;
      color: #15803d;
    }
    .stat-tag.absent {
      background: #fee2e2;
      color: #b91c1c;
    }
    .stat-tag.late {
      background: #fef3c7;
      color: #b45309;
    }
    .stat-tag.excused {
      background: #e0f2fe;
      color: #0369a1;
    }
    .table-container {
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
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
    .roll-val {
      font-weight: 700;
      color: #475569;
    }
    .adm-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 6px;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #dbeafe;
    }
    .student-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .full-name {
      font-weight: 600;
      color: #0f172a;
    }
    .status-button-group {
      display: flex;
      gap: 4px;
    }
    .status-btn {
      width: 34px;
      height: 34px;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
      background: #ffffff;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
      color: #64748b;
    }
    .status-btn:hover {
      background: #f8fafc;
    }
    .status-btn.p.active {
      background: #16a34a;
      color: #ffffff;
      border-color: #16a34a;
    }
    .status-btn.a.active {
      background: #dc2626;
      color: #ffffff;
      border-color: #dc2626;
    }
    .status-btn.l.active {
      background: #d97706;
      color: #ffffff;
      border-color: #d97706;
    }
    .status-btn.hd.active {
      background: #ea580c;
      color: #ffffff;
      border-color: #ea580c;
    }
    .status-btn.e.active {
      background: #0284c7;
      color: #ffffff;
      border-color: #0284c7;
    }
    .remark-input {
      width: 100%;
      max-width: 280px;
      padding: 6px 10px;
      font-size: 0.8125rem;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      outline: none;
      transition: border-color 0.2s;
    }
    .remark-input:focus {
      border-color: #3b82f6;
    }
    .table-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 20px;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      font-size: 0.875rem;
      color: #475569;
    }
    .analytics-wrap {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .stats-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
    }
    .stat-box {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 16px;
      border-radius: 10px;
      border: 1px solid #e2e8f0;
      background: #ffffff;
    }
    .stat-box.primary .box-val { color: #2563eb; }
    .stat-box.success .box-val { color: #16a34a; }
    .stat-box.danger .box-val { color: #dc2626; }
    .stat-box.warning .box-val { color: #d97706; }
    .box-val {
      font-size: 1.75rem;
      font-weight: 800;
    }
    .box-lbl {
      font-size: 0.75rem;
      color: #64748b;
      font-weight: 500;
    }
    .history-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
    }
    .card-title {
      margin: 0;
      padding: 14px 18px;
      font-size: 0.9375rem;
      font-weight: 600;
      color: #0f172a;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
    }
  `]
})
export class AttendanceComponent implements OnInit {
  private attendanceService = inject(AttendanceService);
  private academicService = inject(AcademicService);
  private studentService = inject(StudentService);
  private staffService = inject(StaffService);
  private notify = inject(NotificationService);

  isLoading = signal(true);
  isSaving = signal(false);
  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);
  roster = signal<StudentRosterRow[]>([]);
  allStudents = signal<StudentDto[]>([]);

  selectedClassId: number | null = null;
  selectedSectionId: number | null = null;
  selectedDate: Date = new Date();

  attendanceStatuses = AttendanceStatus;

  // Analytics Tab state
  analyticsStudentId: number | null = null;
  studentStats = signal<StudentAttendanceStatsDto | null>(null);

  // Staff Tab state
  staffDate: Date = new Date();
  staffRecords = signal<StaffAttendanceDto[]>([]);

  // Computed metrics for section
  totalStudents = computed(() => this.roster().length);
  presentCount = computed(() => this.roster().filter(r => r.status === AttendanceStatus.PRESENT).length);
  absentCount = computed(() => this.roster().filter(r => r.status === AttendanceStatus.ABSENT).length);
  lateCount = computed(() => this.roster().filter(r => r.status === AttendanceStatus.LATE).length);
  excusedCount = computed(() => this.roster().filter(r => r.status === AttendanceStatus.EXCUSED).length);

  attendanceRate = computed(() => {
    const total = this.totalStudents();
    if (total === 0) return 0;
    return Math.round((this.presentCount() / total) * 100);
  });

  ngOnInit(): void {
    this.loadPrerequisites();
  }

  private loadPrerequisites(): void {
    this.academicService.getClasses().subscribe({
      next: (res) => {
        if (res.success && res.data.length > 0) {
          this.classes.set(res.data);
          const defaultClass = res.data.find(c => c.name.includes('Class X')) || res.data[0];
          this.selectedClassId = defaultClass.id;
          this.onClassChange();
        }
      }
    });

    this.studentService.searchStudents({ size: 100 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.allStudents.set(res.data.content);
          if (res.data.content.length > 0) {
            this.analyticsStudentId = res.data.content[0].id;
            this.loadStudentStats();
          }
        }
      }
    });

    this.loadStaffAttendance();
  }

  onClassChange(): void {
    if (!this.selectedClassId) return;
    this.academicService.getSections(this.selectedClassId).subscribe({
      next: (res) => {
        if (res.success && res.data.length > 0) {
          this.sections.set(res.data);
          this.selectedSectionId = res.data[0].id;
          this.loadSectionRoster();
        }
      }
    });
  }

  loadSectionRoster(): void {
    if (!this.selectedSectionId) return;
    this.isLoading.set(true);

    const formattedDate = this.selectedDate.toISOString().split('T')[0];

    // Query students in this section and any existing attendance for this date
    this.studentService.searchStudents({ sectionId: this.selectedSectionId, size: 100 }).subscribe({
      next: (studentRes) => {
        if (studentRes.success && studentRes.data) {
          const students = studentRes.data.content;

          this.attendanceService.getSectionAttendance(this.selectedSectionId!, formattedDate).subscribe({
            next: (attRes) => {
              this.isLoading.set(false);
              const existingAtt = (attRes.success ? attRes.data : []) as StudentAttendanceDto[];
              const attMap = new Map<number, StudentAttendanceDto>();
              existingAtt.forEach(a => attMap.set(a.studentId, a));

              const rows: StudentRosterRow[] = students.map(st => {
                const recorded = attMap.get(st.id);
                return {
                  student: st,
                  status: recorded ? recorded.status : AttendanceStatus.PRESENT,
                  remarks: recorded?.remarks || ''
                };
              });

              this.roster.set(rows);
            },
            error: () => {
              this.isLoading.set(false);
            }
          });
        }
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  markAllPresent(): void {
    const updated = this.roster().map(r => ({
      ...r,
      status: AttendanceStatus.PRESENT
    }));
    this.roster.set(updated);
    this.notify.info('All students marked as Present');
  }

  saveSectionAttendance(): void {
    if (!this.selectedSectionId || this.roster().length === 0 || this.isSaving()) return;

    this.isSaving.set(true);
    const formattedDate = this.selectedDate.toISOString().split('T')[0];

    const items: StudentAttendanceItemDto[] = this.roster().map(r => ({
      studentId: r.student.id,
      status: r.status,
      remarks: r.remarks || undefined
    }));

    this.attendanceService.markStudentAttendance({
      sectionId: this.selectedSectionId,
      attendanceDate: formattedDate,
      items
    }).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        if (res.success) {
          this.notify.success(`Attendance saved: ${res.data.presentCount}/${res.data.totalStudents} Present (${res.data.attendancePercentage}%)`);
        } else {
          this.notify.error(res.message || 'Failed to save attendance');
        }
      },
      error: (err) => {
        this.isSaving.set(false);
        this.notify.error(err.error?.message || 'Failed to save attendance');
      }
    });
  }

  loadStudentStats(): void {
    if (!this.analyticsStudentId) return;
    this.attendanceService.getStudentStats(this.analyticsStudentId).subscribe({
      next: (res) => {
        if (res.success) {
          this.studentStats.set(res.data);
        }
      }
    });
  }

  loadStaffAttendance(): void {
    const formattedDate = this.staffDate.toISOString().split('T')[0];
    this.attendanceService.getStaffAttendance(formattedDate).subscribe({
      next: (res) => {
        if (res.success) {
          this.staffRecords.set(res.data);
        }
      }
    });
  }
}
