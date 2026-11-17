import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

import { HomeworkService } from '../../core/services/homework.service';
import { AcademicService } from '../../core/services/academic.service';
import { NotificationService } from '../../core/services/notification.service';
import { HomeworkDto, HomeworkStatsDto } from '../../core/models/homework.model';
import { SchoolClass, Section, Subject } from '../../core/models/academic.model';

import { CreateHomeworkDialogComponent } from './components/create-homework-dialog/create-homework-dialog.component';
import { SubmissionsListDialogComponent } from './components/submissions-list-dialog/submissions-list-dialog.component';

@Component({
  selector: 'app-homework',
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
    MatChipsModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    StatCardComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="homework-container">
      <app-page-header
        title="Homework & Assignments"
        subtitle="Manage daily curriculum assignments, collect digital submissions, and evaluate student work"
      >
        <button mat-flat-button color="primary" class="header-action-btn" (click)="openCreateHomeworkDialog()">
          <mat-icon>post_add</mat-icon>
          <span>Create Assignment</span>
        </button>
      </app-page-header>

      <!-- KPI STAT CARDS -->
      <div class="stats-grid">
        <app-stat-card
          title="Assignments Created"
          [value]="stats()?.totalAssigned ?? 0"
          icon="assignment"
          trend="Total Active"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Student Submissions"
          [value]="stats()?.totalSubmissions ?? 0"
          icon="task_alt"
          trend="Turned-in Tasks"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Pending Evaluations"
          [value]="stats()?.pendingEvaluations ?? 0"
          icon="pending_actions"
          trend="Awaiting Grading"
          [trendPositive]="false"
        ></app-stat-card>

        <app-stat-card
          title="Graded Submissions"
          [value]="stats()?.evaluatedCount ?? 0"
          icon="verified"
          trend="Marks Recorded"
          [trendPositive]="true"
        ></app-stat-card>
      </div>

      <!-- FILTER RIBBON -->
      <div class="filter-card">
        <div class="filters-row">
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Select Class</mat-label>
            <mat-select [value]="selectedClassId()" (selectionChange)="onClassChange($event.value)">
              <mat-option *ngFor="let c of classes()" [value]="c.id">
                {{ c.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Section</mat-label>
            <mat-select [value]="selectedSectionId()" (selectionChange)="onSectionChange($event.value)">
              <mat-option [value]="null">All Sections</mat-option>
              <mat-option *ngFor="let s of sections()" [value]="s.id">
                Section {{ s.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- LOADING STATE -->
      <div *ngIf="loading()" class="loading-state">
        <mat-spinner diameter="40"></mat-spinner>
        <span>Loading assignments...</span>
      </div>

      <!-- EMPTY STATE -->
      <div *ngIf="!loading() && homeworkList().length === 0" class="empty-feed">
        <app-empty-state
          icon="menu_book"
          title="No Homework Assigned"
          description="There are currently no assignments posted for the selected class and section."
          actionLabel="Create First Assignment"
          actionIcon="add"
          (actionClick)="openCreateHomeworkDialog()"
        ></app-empty-state>
      </div>

      <!-- HOMEWORK FEED -->
      <div *ngIf="!loading() && homeworkList().length > 0" class="homework-grid">
        <div *ngFor="let hw of homeworkList()" class="hw-card">
          <div class="hw-card-header">
            <div class="subject-tag">
              <span class="subject-badge">{{ hw.subjectCode }}</span>
              <span class="subject-name">{{ hw.subjectName }}</span>
            </div>
            <div class="header-badges">
              <span class="class-badge">
                {{ hw.className }} {{ hw.sectionName ? 'Section ' + hw.sectionName : '(All)' }}
              </span>
              <span class="status-pill" [attr.data-status]="hw.status">
                {{ hw.status }}
              </span>
            </div>
          </div>

          <div class="hw-card-body">
            <h3 class="hw-title">{{ hw.title }}</h3>
            <p class="hw-description">{{ hw.description }}</p>

            <div *ngIf="hw.attachmentUrl" class="attachment-row">
              <a [href]="hw.attachmentUrl" target="_blank" rel="noopener" class="attachment-btn">
                <mat-icon>attach_file</mat-icon>
                <span>Download Attached Material</span>
              </a>
            </div>
          </div>

          <div class="hw-dates-row">
            <div class="date-item">
              <mat-icon>calendar_today</mat-icon>
              <span>Assigned: <strong>{{ hw.assignedDate | date:'mediumDate' }}</strong></span>
            </div>
            <div class="date-item due-date" [class.overdue]="isPastDue(hw.dueDate)">
              <mat-icon>event_busy</mat-icon>
              <span>Due: <strong>{{ hw.dueDate | date:'mediumDate' }}</strong></span>
            </div>
            <div *ngIf="hw.maxMarks" class="date-item marks-item">
              <mat-icon>grade</mat-icon>
              <span>Max: <strong>{{ hw.maxMarks }} Marks</strong></span>
            </div>
          </div>

          <div class="hw-card-footer">
            <div class="teacher-info">
              <mat-icon>person</mat-icon>
              <span>{{ hw.teacherName }}</span>
            </div>

            <div class="footer-actions">
              <button mat-stroked-button color="primary" class="submissions-btn" (click)="openSubmissionsDialog(hw)">
                <mat-icon>assignment_turned_in</mat-icon>
                <span>Submissions ({{ hw.submissionCount }})</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .homework-container {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .header-action-btn {
      mat-icon {
        margin-right: 6px;
      }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }

    .filter-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px 4px 20px;

      .filters-row {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;

        .filter-field {
          flex: 1;
          min-width: 200px;
          max-width: 320px;
        }
      }
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      gap: 16px;
      color: #64748b;
    }

    .empty-feed {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 40px 20px;
    }

    .homework-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 20px;
    }

    .hw-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      transition: box-shadow 0.2s ease, transform 0.2s ease;

      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        transform: translateY(-2px);
      }
    }

    .hw-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px 12px;
      border-bottom: 1px solid #f1f5f9;
      background: #f8fafc;

      .subject-tag {
        display: flex;
        align-items: center;
        gap: 8px;

        .subject-badge {
          background: #1e3a8a;
          color: #ffffff;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
          letter-spacing: 0.5px;
        }

        .subject-name {
          font-size: 0.88rem;
          font-weight: 600;
          color: #1e293b;
        }
      }

      .header-badges {
        display: flex;
        align-items: center;
        gap: 8px;

        .class-badge {
          font-size: 0.75rem;
          color: #475569;
          background: #e2e8f0;
          padding: 2px 8px;
          border-radius: 4px;
          font-weight: 500;
        }

        .status-pill {
          padding: 2px 8px;
          border-radius: 9999px;
          font-size: 0.72rem;
          font-weight: 700;

          &[data-status="ASSIGNED"] {
            background: #dcfce7;
            color: #15803d;
          }
          &[data-status="CLOSED"] {
            background: #f1f5f9;
            color: #64748b;
          }
          &[data-status="ARCHIVED"] {
            background: #e2e8f0;
            color: #475569;
          }
        }
      }
    }

    .hw-card-body {
      padding: 16px 20px;
      flex: 1;

      .hw-title {
        margin: 0 0 8px;
        font-size: 1.05rem;
        font-weight: 700;
        color: #0f172a;
        line-height: 1.4;
      }

      .hw-description {
        margin: 0;
        font-size: 0.875rem;
        color: #475569;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .attachment-row {
        margin-top: 12px;

        .attachment-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.78rem;
          font-weight: 600;
          color: #2563eb;
          background: #eff6ff;
          padding: 6px 12px;
          border-radius: 6px;
          text-decoration: none;
          transition: background 0.2s;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
          }

          &:hover {
            background: #dbeafe;
          }
        }
      }
    }

    .hw-dates-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      padding: 10px 20px;
      background: #fafafa;
      border-top: 1px solid #f1f5f9;
      border-bottom: 1px solid #f1f5f9;
      font-size: 0.78rem;
      color: #64748b;

      .date-item {
        display: flex;
        align-items: center;
        gap: 4px;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }

        strong {
          color: #1e293b;
        }

        &.due-date.overdue {
          color: #dc2626;
          strong {
            color: #dc2626;
          }
        }
      }
    }

    .hw-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 20px;

      .teacher-info {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.78rem;
        color: #64748b;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }
      }

      .footer-actions {
        .submissions-btn {
          font-size: 0.78rem;
          height: 32px;
          padding: 0 12px;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
            margin-right: 4px;
          }
        }
      }
    }
  `]
})
export class HomeworkComponent implements OnInit {
  private homeworkService = inject(HomeworkService);
  private academicService = inject(AcademicService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);

  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);
  subjects = signal<Subject[]>([]);
  homeworkList = signal<HomeworkDto[]>([]);
  stats = signal<HomeworkStatsDto | null>(null);

  selectedClassId = signal<number | null>(null);
  selectedSectionId = signal<number | null>(null);
  loading = signal<boolean>(false);

  ngOnInit(): void {
    this.loadStats();
    this.loadAcademicData();
  }

  loadStats(): void {
    this.homeworkService.getHomeworkStats().subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => {}
    });
  }

  loadAcademicData(): void {
    this.academicService.getClasses().subscribe({
      next: (res) => {
        const classList = res.data;
        this.classes.set(classList);
        if (classList.length > 0) {
          this.selectedClassId.set(classList[0].id);
          this.loadSectionsAndHomework(classList[0].id);
        }
      }
    });

    this.academicService.getSubjects().subscribe({
      next: (res) => this.subjects.set(res.data)
    });
  }

  loadSectionsAndHomework(classId: number): void {
    this.academicService.getSectionsByClass(classId).subscribe({
      next: (res) => {
        this.sections.set(res.data);
      }
    });
    this.loadHomework(classId, this.selectedSectionId());
  }

  loadHomework(classId: number, sectionId: number | null): void {
    this.loading.set(true);
    this.homeworkService.getHomework(classId, sectionId ?? undefined).subscribe({
      next: (items) => {
        this.homeworkList.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  onClassChange(classId: number): void {
    this.selectedClassId.set(classId);
    this.selectedSectionId.set(null);
    this.loadSectionsAndHomework(classId);
  }

  onSectionChange(sectionId: number | null): void {
    this.selectedSectionId.set(sectionId);
    const classId = this.selectedClassId();
    if (classId) {
      this.loadHomework(classId, sectionId);
    }
  }

  isPastDue(dueDateStr: string): boolean {
    const due = new Date(dueDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  }

  openCreateHomeworkDialog(): void {
    const classId = this.selectedClassId();
    if (!classId) return;

    const ref = this.dialog.open(CreateHomeworkDialogComponent, {
      width: '620px',
      data: {
        classId,
        sections: this.sections(),
        subjects: this.subjects()
      }
    });

    ref.afterClosed().subscribe((created: boolean) => {
      if (created) {
        this.loadHomework(classId, this.selectedSectionId());
        this.loadStats();
      }
    });
  }

  openSubmissionsDialog(homework: HomeworkDto): void {
    const ref = this.dialog.open(SubmissionsListDialogComponent, {
      width: '850px',
      data: { homework }
    });

    ref.afterClosed().subscribe(() => {
      // Refresh list to update submission count and stats
      const classId = this.selectedClassId();
      if (classId) {
        this.loadHomework(classId, this.selectedSectionId());
      }
      this.loadStats();
    });
  }
}
