import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

import { AcademicService } from '../../core/services/academic.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  AcademicYear,
  SchoolClass,
  Section,
  Subject,
  ClassSubject,
  Room,
  SchoolProfile
} from '../../core/models/academic.model';

import { CreateAcademicYearDialogComponent } from './components/create-academic-year-dialog/create-academic-year-dialog.component';
import { CreateClassDialogComponent } from './components/create-class-dialog/create-class-dialog.component';
import { CreateSectionDialogComponent } from './components/create-section-dialog/create-section-dialog.component';
import { CreateSubjectDialogComponent } from './components/create-subject-dialog/create-subject-dialog.component';
import { AssignSubjectDialogComponent } from './components/assign-subject-dialog/assign-subject-dialog.component';
import { CreateRoomDialogComponent } from './components/create-room-dialog/create-room-dialog.component';

@Component({
  selector: 'app-academics',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
    MatMenuModule,
    PageHeaderComponent,
    DataTableComponent,
    StatCardComponent,
    StatusBadgeComponent,
    DateFormatPipe
  ],
  template: `
    <app-page-header
      title="School & Academic Setup"
      subtitle="Institutional profile, CBSE academic cycles, Nursery–XII classes, sections, subject catalogs, and facilities"
    >
      <div actions class="header-actions">
        <button mat-stroked-button (click)="openCreateYearDialog()">
          <mat-icon>event</mat-icon>
          <span>New Session</span>
        </button>
        <button mat-flat-button color="primary" (click)="openCreateClassDialog()">
          <mat-icon>add</mat-icon>
          <span>Add Class</span>
        </button>
      </div>
    </app-page-header>

    <!-- Top KPI Summary Cards -->
    <div class="stats-grid">
      <app-stat-card
        title="Total Classes"
        [value]="classes().length"
        icon="school"
        color="primary"
      ></app-stat-card>
      <app-stat-card
        title="Total Sections"
        [value]="totalSections()"
        icon="groups"
        color="success"
      ></app-stat-card>
      <app-stat-card
        title="Subjects in Catalog"
        [value]="subjects().length"
        icon="menu_book"
        color="warning"
      ></app-stat-card>
      <app-stat-card
        title="Active Session"
        [value]="currentSessionName()"
        icon="date_range"
        color="info"
      ></app-stat-card>
    </div>

    <!-- Academics Multi-Tab Configuration Panel -->
    <mat-tab-group animationDuration="200ms" class="academic-tabs" [(selectedIndex)]="activeTabIndex">

      <!-- ================= TAB 1: CLASSES & SECTIONS ================= -->
      <mat-tab label="Classes & Sections">
        <div class="tab-content">
          <div class="tab-header">
            <div>
              <h3>Institutional Class Directory</h3>
              <p class="text-secondary">Nursery through Class XII with capacity management and assigned teachers</p>
            </div>
            <button mat-flat-button color="primary" (click)="openCreateClassDialog()">
              <mat-icon>add</mat-icon>
              <span>Add Class</span>
            </button>
          </div>

          <div class="classes-grid">
            @for (cls of classes(); track cls.id) {
              <div class="class-card">
                <div class="class-card-header">
                  <div>
                    <h4 class="class-title">{{ cls.name }}</h4>
                    <span class="stage-chip" [ngClass]="getStageClass(cls.stage)">
                      {{ formatStage(cls.stage) }}
                    </span>
                  </div>
                  <button mat-stroked-button color="primary" (click)="openCreateSectionDialog(cls)" class="add-sec-btn">
                    <mat-icon>add</mat-icon>
                    <span>Section</span>
                  </button>
                </div>

                <div class="sections-list">
                  <div class="section-header-label">Configured Sections ({{ cls.sections.length }}):</div>
                  @if (cls.sections.length === 0) {
                    <div class="no-sections">No sections created yet</div>
                  }
                  @for (sec of cls.sections; track sec.id) {
                    <div class="section-row">
                      <div class="section-left">
                        <span class="section-badge">Section {{ sec.name }}</span>
                        <span class="capacity-tag">
                          <mat-icon class="inline-icon">people</mat-icon>
                          Cap: {{ sec.maxCapacity }}
                        </span>
                      </div>
                      <div class="section-right">
                        <span class="room-tag" *ngIf="sec.roomNumber">
                          <mat-icon class="inline-icon">meeting_room</mat-icon>
                          {{ sec.roomNumber }}
                        </span>
                        <span class="teacher-tag" *ngIf="sec.classTeacherUsername">
                          <mat-icon class="inline-icon">person</mat-icon>
                          {{ sec.classTeacherUsername }}
                        </span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </mat-tab>

      <!-- ================= TAB 2: ACADEMIC SESSIONS ================= -->
      <mat-tab label="Academic Sessions">
        <div class="tab-content">
          <div class="tab-header">
            <div>
              <h3>Academic Session Cycles</h3>
              <p class="text-secondary">Configure annual academic calendars and set the current active session</p>
            </div>
            <button mat-flat-button color="primary" (click)="openCreateYearDialog()">
              <mat-icon>add</mat-icon>
              <span>New Academic Year</span>
            </button>
          </div>

          <app-data-table
            [columns]="yearColumns"
            [data]="academicYears()"
            [loading]="loadingYears()"
            [totalElements]="academicYears().length"
          >
            <ng-template let-row let-key="key">
              <ng-container *ngIf="key === 'name'">
                <div class="year-name-cell">
                  <strong>{{ row.name }}</strong>
                  <span *ngIf="row.isCurrent" class="current-session-badge">ACTIVE SESSION</span>
                </div>
              </ng-container>

              <ng-container *ngIf="key === 'dates'">
                <span>{{ row.startDate | dateFormat:'mediumDate' }} — {{ row.endDate | dateFormat:'mediumDate' }}</span>
              </ng-container>

              <ng-container *ngIf="key === 'status'">
                <app-status-badge [status]="row.status"></app-status-badge>
              </ng-container>

              <ng-container *ngIf="key === 'actions'">
                <button
                  mat-stroked-button
                  color="primary"
                  *ngIf="!row.isCurrent"
                  (click)="confirmActivateYear(row)"
                >
                  <mat-icon>check_circle</mat-icon>
                  <span>Set Active</span>
                </button>
              </ng-container>
            </ng-template>
          </app-data-table>
        </div>
      </mat-tab>

      <!-- ================= TAB 3: CBSE SUBJECT CATALOG ================= -->
      <mat-tab label="CBSE Subject Catalog">
        <div class="tab-content">
          <div class="tab-header">
            <div>
              <h3>Institutional Subject Catalog</h3>
              <p class="text-secondary">CBSE Core Scholastic, Elective, and Co-Scholastic subjects</p>
            </div>
            <button mat-flat-button color="primary" (click)="openCreateSubjectDialog()">
              <mat-icon>add</mat-icon>
              <span>Add Subject</span>
            </button>
          </div>

          <app-data-table
            [columns]="subjectColumns"
            [data]="subjects()"
            [loading]="loadingSubjects()"
            [totalElements]="subjects().length"
          >
            <ng-template let-row let-key="key">
              <ng-container *ngIf="key === 'code'">
                <span class="subject-code-badge">{{ row.code }}</span>
              </ng-container>

              <ng-container *ngIf="key === 'name'">
                <span class="subject-name-cell">{{ row.name }}</span>
              </ng-container>

              <ng-container *ngIf="key === 'type'">
                <span class="subject-type-tag" [ngClass]="getSubjectTypeClass(row.subjectType)">
                  {{ row.subjectType }}
                </span>
              </ng-container>

              <ng-container *ngIf="key === 'isElective'">
                <span class="elective-tag" [class.is-elective]="row.isElective">
                  {{ row.isElective ? 'Elective' : 'Core Compulsory' }}
                </span>
              </ng-container>
            </ng-template>
          </app-data-table>
        </div>
      </mat-tab>

      <!-- ================= TAB 4: CURRICULUM MAPPING ================= -->
      <mat-tab label="Class Curriculum">
        <div class="tab-content">
          <div class="curriculum-selector-bar">
            <mat-form-field appearance="outline" class="class-picker">
              <mat-label>Select Academic Class</mat-label>
              <mat-select [value]="selectedClassId()" (selectionChange)="onClassSelect($event.value)">
                @for (c of classes(); track c.id) {
                  <mat-option [value]="c.id">{{ c.name }} (Grade {{ c.numericGrade }})</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <button
              mat-flat-button
              color="primary"
              (click)="openAssignSubjectDialog()"
              [disabled]="!selectedClassId()"
            >
              <mat-icon>add_task</mat-icon>
              <span>Map Subject to Class</span>
            </button>
          </div>

          <app-data-table
            [columns]="curriculumColumns"
            [data]="classSubjects()"
            [loading]="loadingCurriculum()"
            [totalElements]="classSubjects().length"
            emptyTitle="No Subjects Mapped"
            emptyDescription="No subjects have been assigned to this class curriculum yet."
          >
            <ng-template let-row let-key="key">
              <ng-container *ngIf="key === 'subject'">
                <div class="curriculum-subject-cell">
                  <span class="subject-code-badge">{{ row.subjectCode }}</span>
                  <strong>{{ row.subjectName }}</strong>
                </div>
              </ng-container>

              <ng-container *ngIf="key === 'type'">
                <span class="subject-type-tag" [ngClass]="getSubjectTypeClass(row.subjectType)">
                  {{ row.subjectType }}
                </span>
              </ng-container>

              <ng-container *ngIf="key === 'periods'">
                <span>{{ row.weeklyPeriods }} periods/wk</span>
              </ng-container>

              <ng-container *ngIf="key === 'credits'">
                <span>{{ row.credits }} Marks</span>
              </ng-container>

              <ng-container *ngIf="key === 'compulsory'">
                <span class="status-pill" [class.status-success]="row.isCompulsory" [class.status-warning]="!row.isCompulsory">
                  {{ row.isCompulsory ? 'Compulsory' : 'Optional' }}
                </span>
              </ng-container>

              <ng-container *ngIf="key === 'actions'">
                <button mat-icon-button color="warn" (click)="removeSubjectFromClass(row)" matTooltip="Remove Subject">
                  <mat-icon>delete</mat-icon>
                </button>
              </ng-container>
            </ng-template>
          </app-data-table>
        </div>
      </mat-tab>

      <!-- ================= TAB 5: ROOMS & INFRASTRUCTURE ================= -->
      <mat-tab label="Campus Facilities">
        <div class="tab-content">
          <div class="tab-header">
            <div>
              <h3>Classrooms, Laboratories & Infrastructure</h3>
              <p class="text-secondary">Physical space allocations, seating capacities, and room definitions</p>
            </div>
            <button mat-flat-button color="primary" (click)="openCreateRoomDialog()">
              <mat-icon>add</mat-icon>
              <span>Add Facility / Room</span>
            </button>
          </div>

          <app-data-table
            [columns]="roomColumns"
            [data]="rooms()"
            [loading]="loadingRooms()"
            [totalElements]="rooms().length"
          >
            <ng-template let-row let-key="key">
              <ng-container *ngIf="key === 'roomNumber'">
                <div class="room-number-cell">
                  <mat-icon class="room-icon">meeting_room</mat-icon>
                  <strong>{{ row.roomNumber }}</strong>
                </div>
              </ng-container>

              <ng-container *ngIf="key === 'buildingBlock'">
                <span>{{ row.buildingBlock || 'Main Campus' }} (Floor {{ row.floor }})</span>
              </ng-container>

              <ng-container *ngIf="key === 'capacity'">
                <span class="capacity-pill">{{ row.capacity }} seats</span>
              </ng-container>

              <ng-container *ngIf="key === 'roomType'">
                <span class="room-type-tag">{{ row.roomType }}</span>
              </ng-container>
            </ng-template>
          </app-data-table>
        </div>
      </mat-tab>

      <!-- ================= TAB 6: SCHOOL PROFILE ================= -->
      <mat-tab label="Institutional Profile">
        <div class="tab-content profile-tab">
          <div class="tab-header">
            <div>
              <h3>CBSE Institutional Metadata</h3>
              <p class="text-secondary">Official affiliation number, school codes, contact details, and principal record</p>
            </div>
          </div>

          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="profile-card">
            <div class="form-grid">
              <mat-form-field appearance="outline" class="col-span-2">
                <mat-label>School Name</mat-label>
                <input matInput formControlName="schoolName" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>CBSE Affiliation Number</mat-label>
                <input matInput formControlName="affiliationNumber" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>School Code</mat-label>
                <input matInput formControlName="schoolCode" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Board</mat-label>
                <input matInput formControlName="board" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Principal Name</mat-label>
                <input matInput formControlName="principalName" />
              </mat-form-field>

              <mat-form-field appearance="outline" class="col-span-2">
                <mat-label>Campus Address</mat-label>
                <input matInput formControlName="address" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>City</mat-label>
                <input matInput formControlName="city" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>State</mat-label>
                <input matInput formControlName="state" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Phone</mat-label>
                <input matInput formControlName="phone" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Email</mat-label>
                <input matInput formControlName="email" />
              </mat-form-field>
            </div>

            <div class="profile-actions">
              <button mat-flat-button color="primary" type="submit" [disabled]="profileForm.invalid || savingProfile">
                <mat-icon>save</mat-icon>
                <span>{{ savingProfile ? 'Saving Changes...' : 'Save Institutional Profile' }}</span>
              </button>
            </div>
          </form>
        </div>
      </mat-tab>
    </mat-tab-group>
  `,
  styles: [`
    .header-actions { display: flex; gap: var(--spacing-2); }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: var(--spacing-4);
      margin-bottom: var(--spacing-4);
    }
    .academic-tabs {
      background: var(--color-surface);
      border-radius: var(--radius-md);
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
    }
    .tab-content {
      padding: var(--spacing-4);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
    }
    .tab-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      h3 { margin: 0 0 4px 0; font-size: var(--font-size-md); font-weight: 600; }
      .text-secondary { margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary); }
    }
    .classes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: var(--spacing-4);
    }
    .class-card {
      background: var(--color-background);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: var(--spacing-3);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-3);
    }
    .class-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      .class-title { margin: 0 0 4px 0; font-size: var(--font-size-md); font-weight: 600; }
    }
    .stage-chip {
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 600;
      text-transform: uppercase;
      &.stage-foundational { background: #dbeafe; color: #1e40af; }
      &.stage-preparatory { background: #dcfce7; color: #166534; }
      &.stage-middle { background: #fef3c7; color: #92400e; }
      &.stage-secondary { background: #f3e8ff; color: #6b21a8; }
      &.stage-senior-secondary { background: #fee2e2; color: #991b1b; }
    }
    .sections-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      .section-header-label { font-size: var(--font-size-xs); font-weight: 600; color: var(--color-text-secondary); }
      .no-sections { font-size: var(--font-size-xs); color: var(--color-text-muted); font-style: italic; }
    }
    .section-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--color-surface);
      border: 1px solid var(--color-border-light);
      border-radius: var(--radius-sm);
      padding: 6px 10px;
    }
    .section-left, .section-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .section-badge { font-weight: 600; font-size: var(--font-size-sm); }
    .capacity-tag, .room-tag, .teacher-tag {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-size: var(--font-size-xs);
      color: var(--color-text-secondary);
      .inline-icon { font-size: 14px; width: 14px; height: 14px; }
    }
    .year-name-cell {
      display: flex;
      align-items: center;
      gap: var(--spacing-2);
      .current-session-badge {
        background: #059669;
        color: white;
        font-size: 10px;
        padding: 2px 6px;
        border-radius: 4px;
        font-weight: 700;
      }
    }
    .subject-code-badge {
      display: inline-block;
      background: var(--color-primary-light, #e0e7ff);
      color: var(--color-primary);
      font-weight: 700;
      font-size: var(--font-size-xs);
      padding: 2px 6px;
      border-radius: 4px;
      margin-right: 6px;
    }
    .subject-type-tag {
      font-size: var(--font-size-xs);
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 500;
      &.type-theory { background: #eff6ff; color: #1d4ed8; }
      &.type-practical { background: #fdf2f8; color: #9d174d; }
      &.type-co-scholastic { background: #f0fdf4; color: #15803d; }
    }
    .elective-tag {
      font-size: var(--font-size-xs);
      color: var(--color-text-secondary);
      &.is-elective { color: #d97706; font-weight: 600; }
    }
    .curriculum-selector-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--spacing-3);
      flex-wrap: wrap;
    }
    .class-picker {
      width: 280px;
      margin-bottom: -1.25em;
    }
    .curriculum-subject-cell {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .room-number-cell {
      display: flex;
      align-items: center;
      gap: 6px;
      .room-icon { color: var(--color-primary); }
    }
    .capacity-pill {
      background: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: var(--font-size-xs);
      font-weight: 500;
    }
    .room-type-tag {
      font-size: var(--font-size-xs);
      font-weight: 600;
      color: var(--color-text-secondary);
    }
    .profile-card {
      background: var(--color-background);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: var(--spacing-4);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-3);
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--spacing-3);
      .col-span-2 { grid-column: span 2; }
    }
    .profile-actions {
      display: flex;
      justify-content: flex-end;
    }
    .status-pill {
      display: inline-flex;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: var(--font-size-xs);
      font-weight: 600;
      &.status-success { background: #d1fae5; color: #065f46; }
      &.status-warning { background: #fef3c7; color: #92400e; }
    }
  `]
})
export class AcademicsComponent implements OnInit {
  private academicService = inject(AcademicService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private fb = inject(FormBuilder);

  activeTabIndex = 0;

  // Signals
  classes = signal<SchoolClass[]>([]);
  academicYears = signal<AcademicYear[]>([]);
  subjects = signal<Subject[]>([]);
  classSubjects = signal<ClassSubject[]>([]);
  rooms = signal<Room[]>([]);
  selectedClassId = signal<number | null>(null);

  loadingYears = signal<boolean>(false);
  loadingSubjects = signal<boolean>(false);
  loadingCurriculum = signal<boolean>(false);
  loadingRooms = signal<boolean>(false);
  savingProfile = false;

  totalSections = computed(() => this.classes().reduce((acc, c) => acc + (c.sections?.length || 0), 0));
  currentSessionName = computed(() => {
    const current = this.academicYears().find(y => y.isCurrent);
    return current ? current.name : '2026-2027';
  });

  // Data Table column definitions
  yearColumns: TableColumn[] = [
    { key: 'name', header: 'Session Cycle' },
    { key: 'dates', header: 'Duration' },
    { key: 'status', header: 'Status' },
    { key: 'actions', header: 'Action', width: '120px' }
  ];

  subjectColumns: TableColumn[] = [
    { key: 'code', header: 'Code', width: '90px' },
    { key: 'name', header: 'Subject Full Name' },
    { key: 'type', header: 'Category' },
    { key: 'isElective', header: 'Offering' }
  ];

  curriculumColumns: TableColumn[] = [
    { key: 'subject', header: 'Subject' },
    { key: 'type', header: 'Type' },
    { key: 'periods', header: 'Weekly Load' },
    { key: 'credits', header: 'Total Marks' },
    { key: 'compulsory', header: 'Classification' },
    { key: 'actions', header: 'Actions', width: '70px' }
  ];

  roomColumns: TableColumn[] = [
    { key: 'roomNumber', header: 'Room / Facility' },
    { key: 'buildingBlock', header: 'Location' },
    { key: 'capacity', header: 'Capacity' },
    { key: 'roomType', header: 'Type' }
  ];

  profileForm: FormGroup = this.fb.group({
    schoolName: ['Delhi Public School (Sample CBSE)', [Validators.required]],
    affiliationNumber: ['CBSE/AFF/2026/00123'],
    schoolCode: ['CBSE-00123'],
    board: ['CBSE'],
    principalName: ['Dr. S. K. Sharma'],
    address: ['Sector 12, Institutional Area, R.K. Puram'],
    city: ['New Delhi'],
    state: ['Delhi'],
    phone: ['+91-11-26170055'],
    email: ['admin@school.internal']
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loadClasses();
    this.loadAcademicYears();
    this.loadSubjects();
    this.loadRooms();
    this.loadSchoolProfile();
  }

  loadClasses(): void {
    this.academicService.getClasses().subscribe({
      next: res => {
        if (res?.data && res.data.length > 0) {
          this.classes.set(res.data);
          if (!this.selectedClassId()) {
            this.selectedClassId.set(res.data[0].id);
            this.loadCurriculum(res.data[0].id);
          }
        } else {
          this.useFallbackClasses();
        }
      },
      error: () => this.useFallbackClasses()
    });
  }

  loadAcademicYears(): void {
    this.loadingYears.set(true);
    this.academicService.getAcademicYears().subscribe({
      next: res => {
        this.loadingYears.set(false);
        this.academicYears.set(res.data || this.getFallbackYears());
      },
      error: () => {
        this.loadingYears.set(false);
        this.academicYears.set(this.getFallbackYears());
      }
    });
  }

  loadSubjects(): void {
    this.loadingSubjects.set(true);
    this.academicService.getSubjects().subscribe({
      next: res => {
        this.loadingSubjects.set(false);
        this.subjects.set(res.data || this.getFallbackSubjects());
      },
      error: () => {
        this.loadingSubjects.set(false);
        this.subjects.set(this.getFallbackSubjects());
      }
    });
  }

  loadCurriculum(classId: number): void {
    this.loadingCurriculum.set(true);
    this.academicService.getClassSubjects(classId).subscribe({
      next: res => {
        this.loadingCurriculum.set(false);
        this.classSubjects.set(res.data || this.getFallbackCurriculum(classId));
      },
      error: () => {
        this.loadingCurriculum.set(false);
        this.classSubjects.set(this.getFallbackCurriculum(classId));
      }
    });
  }

  loadRooms(): void {
    this.loadingRooms.set(true);
    this.academicService.getRooms().subscribe({
      next: res => {
        this.loadingRooms.set(false);
        this.rooms.set(res.data || this.getFallbackRooms());
      },
      error: () => {
        this.loadingRooms.set(false);
        this.rooms.set(this.getFallbackRooms());
      }
    });
  }

  loadSchoolProfile(): void {
    this.academicService.getSchoolProfile().subscribe({
      next: res => {
        if (res?.data) {
          this.profileForm.patchValue(res.data);
        }
      }
    });
  }

  onClassSelect(classId: number): void {
    this.selectedClassId.set(classId);
    this.loadCurriculum(classId);
  }

  openCreateClassDialog(): void {
    const ref = this.dialog.open(CreateClassDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(created => {
      if (created) this.loadClasses();
    });
  }

  openCreateSectionDialog(schoolClass: SchoolClass): void {
    const ref = this.dialog.open(CreateSectionDialogComponent, {
      width: '480px',
      data: { schoolClass }
    });
    ref.afterClosed().subscribe(created => {
      if (created) this.loadClasses();
    });
  }

  openCreateYearDialog(): void {
    const ref = this.dialog.open(CreateAcademicYearDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(created => {
      if (created) this.loadAcademicYears();
    });
  }

  openCreateSubjectDialog(): void {
    const ref = this.dialog.open(CreateSubjectDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(created => {
      if (created) this.loadSubjects();
    });
  }

  openAssignSubjectDialog(): void {
    const currentClass = this.classes().find(c => c.id === this.selectedClassId());
    if (!currentClass) return;

    const ref = this.dialog.open(AssignSubjectDialogComponent, {
      width: '480px',
      data: { schoolClass: currentClass }
    });
    ref.afterClosed().subscribe(assigned => {
      if (assigned) this.loadCurriculum(currentClass.id);
    });
  }

  openCreateRoomDialog(): void {
    const ref = this.dialog.open(CreateRoomDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(created => {
      if (created) this.loadRooms();
    });
  }

  confirmActivateYear(year: AcademicYear): void {
    const data: ConfirmDialogData = {
      title: 'Activate Academic Session',
      message: `Set session '${year.name}' as the active institutional year? All daily attendance, grade recording, and admissions will default to this session.`,
      confirmLabel: 'Activate Session'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data });
    ref.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.academicService.activateAcademicYear(year.id).subscribe({
          next: () => {
            this.notification.success(`Session '${year.name}' is now active.`);
            this.loadAcademicYears();
          },
          error: err => this.notification.error(err?.error?.message || 'Failed to activate session.')
        });
      }
    });
  }

  removeSubjectFromClass(classSubject: ClassSubject): void {
    if (!this.selectedClassId()) return;

    const data: ConfirmDialogData = {
      title: 'Remove Subject Mapping',
      message: `Are you sure you want to unmap '${classSubject.subjectName}' from this class curriculum?`,
      confirmLabel: 'Remove',
      isDanger: true
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data });
    ref.afterClosed().subscribe(confirmed => {
      if (confirmed && this.selectedClassId()) {
        this.academicService.removeSubject(this.selectedClassId()!, classSubject.subjectId).subscribe({
          next: () => {
            this.notification.success(`Subject removed from class.`);
            this.loadCurriculum(this.selectedClassId()!);
          },
          error: err => this.notification.error(err?.error?.message || 'Failed to remove subject.')
        });
      }
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;

    this.savingProfile = true;
    this.academicService.updateSchoolProfile(this.profileForm.value).subscribe({
      next: () => {
        this.savingProfile = false;
        this.notification.success('School profile updated successfully.');
      },
      error: err => {
        this.savingProfile = false;
        this.notification.error(err?.error?.message || 'Failed to update profile.');
      }
    });
  }

  formatStage(stage: string): string {
    return stage ? stage.replace('_', ' ') : '';
  }

  getStageClass(stage: string): string {
    switch (stage) {
      case 'FOUNDATIONAL': return 'stage-foundational';
      case 'PREPARATORY': return 'stage-preparatory';
      case 'MIDDLE': return 'stage-middle';
      case 'SECONDARY': return 'stage-secondary';
      case 'SENIOR_SECONDARY': return 'stage-senior-secondary';
      default: return '';
    }
  }

  getSubjectTypeClass(type: string): string {
    switch (type) {
      case 'THEORY': return 'type-theory';
      case 'PRACTICAL': return 'type-practical';
      case 'CO_SCHOLASTIC': return 'type-co-scholastic';
      default: return '';
    }
  }

  private useFallbackClasses(): void {
    const list: SchoolClass[] = [
      {
        id: 1, name: 'Nursery', numericGrade: 0, stage: 'FOUNDATIONAL', displayOrder: 1,
        sections: [
          { id: 1, classId: 1, name: 'A', maxCapacity: 35, roomNumber: 'Room 101' },
          { id: 2, classId: 1, name: 'B', maxCapacity: 35, roomNumber: 'Room 102' }
        ]
      },
      {
        id: 2, name: 'Class I', numericGrade: 1, stage: 'PREPARATORY', displayOrder: 4,
        sections: [
          { id: 3, classId: 2, name: 'A', maxCapacity: 40, roomNumber: 'Room 103', classTeacherUsername: 'verma_teacher' },
          { id: 4, classId: 2, name: 'B', maxCapacity: 40, roomNumber: 'Room 104' }
        ]
      },
      {
        id: 3, name: 'Class X', numericGrade: 10, stage: 'SECONDARY', displayOrder: 13,
        sections: [
          { id: 5, classId: 3, name: 'A', maxCapacity: 40, roomNumber: 'Room 201' },
          { id: 6, classId: 3, name: 'B', maxCapacity: 40, roomNumber: 'Room 202' }
        ]
      },
      {
        id: 4, name: 'Class XII', numericGrade: 12, stage: 'SENIOR_SECONDARY', displayOrder: 15,
        sections: [
          { id: 7, classId: 4, name: 'A', maxCapacity: 40, roomNumber: 'Room 301' },
          { id: 8, classId: 4, name: 'B', maxCapacity: 40, roomNumber: 'Room 302' }
        ]
      }
    ];
    this.classes.set(list);
    if (!this.selectedClassId()) {
      this.selectedClassId.set(1);
      this.classSubjects.set(this.getFallbackCurriculum(1));
    }
  }

  private getFallbackYears(): AcademicYear[] {
    return [
      { id: 1, name: '2025-2026', startDate: '2025-04-01', endDate: '2026-03-31', isCurrent: false, status: 'CLOSED' },
      { id: 2, name: '2026-2027', startDate: '2026-04-01', endDate: '2027-03-31', isCurrent: true, status: 'ACTIVE' },
      { id: 3, name: '2027-2028', startDate: '2027-04-01', endDate: '2028-03-31', isCurrent: false, status: 'UPCOMING' }
    ];
  }

  private getFallbackSubjects(): Subject[] {
    return [
      { id: 1, code: 'ENG', name: 'English Core', subjectType: 'THEORY', isElective: false },
      { id: 2, code: 'HIN', name: 'Hindi Course A', subjectType: 'THEORY', isElective: false },
      { id: 3, code: 'MAT', name: 'Mathematics Standard', subjectType: 'THEORY', isElective: false },
      { id: 4, code: 'SCI', name: 'Science & Technology', subjectType: 'THEORY', isElective: false },
      { id: 5, code: 'SST', name: 'Social Science', subjectType: 'THEORY', isElective: false },
      { id: 6, code: 'PHY', name: 'Physics (Theory & Practical)', subjectType: 'THEORY', isElective: false },
      { id: 7, code: 'CS', name: 'Computer Science', subjectType: 'THEORY', isElective: true },
      { id: 8, code: 'ART', name: 'Art and Craft', subjectType: 'CO_SCHOLASTIC', isElective: false }
    ];
  }

  private getFallbackCurriculum(classId: number): ClassSubject[] {
    return [
      { id: 1, classId, subjectId: 1, subjectCode: 'ENG', subjectName: 'English Core', subjectType: 'THEORY', isCompulsory: true, weeklyPeriods: 6, credits: 100 },
      { id: 2, classId, subjectId: 2, subjectCode: 'HIN', subjectName: 'Hindi Course A', subjectType: 'THEORY', isCompulsory: true, weeklyPeriods: 5, credits: 100 },
      { id: 3, classId, subjectId: 3, subjectCode: 'MAT', subjectName: 'Mathematics Standard', subjectType: 'THEORY', isCompulsory: true, weeklyPeriods: 6, credits: 100 },
      { id: 4, classId, subjectId: 8, subjectCode: 'ART', subjectName: 'Art and Craft', subjectType: 'CO_SCHOLASTIC', isCompulsory: false, weeklyPeriods: 2, credits: 50 }
    ];
  }

  private getFallbackRooms(): Room[] {
    return [
      { id: 1, roomNumber: 'Room 101', buildingBlock: 'Primary Block', floor: 1, capacity: 40, roomType: 'CLASSROOM' },
      { id: 2, roomNumber: 'Room 102', buildingBlock: 'Primary Block', floor: 1, capacity: 40, roomType: 'CLASSROOM' },
      { id: 3, roomNumber: 'Room 201', buildingBlock: 'Middle Block', floor: 2, capacity: 40, roomType: 'CLASSROOM' },
      { id: 4, roomNumber: 'Room 301', buildingBlock: 'Senior Block', floor: 3, capacity: 40, roomType: 'CLASSROOM' },
      { id: 5, roomNumber: 'Science Lab-A', buildingBlock: 'Main Block', floor: 1, capacity: 35, roomType: 'LABORATORY' },
      { id: 6, roomNumber: 'Computer Lab-1', buildingBlock: 'Main Block', floor: 2, capacity: 45, roomType: 'LABORATORY' },
      { id: 7, roomNumber: 'Central Library', buildingBlock: 'Library Wing', floor: 1, capacity: 80, roomType: 'LIBRARY' }
    ];
  }
}
