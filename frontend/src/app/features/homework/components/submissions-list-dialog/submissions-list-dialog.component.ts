import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { HomeworkService } from '../../../../core/services/homework.service';
import { HomeworkDto, HomeworkSubmissionDto } from '../../../../core/models/homework.model';
import { EvaluateSubmissionDialogComponent } from '../evaluate-submission-dialog/evaluate-submission-dialog.component';

@Component({
  selector: 'app-submissions-list-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>assignment_turned_in</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Submissions: {{ data.homework.title }}</h2>
          <p class="subtitle">
            {{ data.homework.className }} {{ data.homework.sectionName ? 'Section ' + data.homework.sectionName : '(All Sections)' }}
            • {{ data.homework.subjectName }} ({{ data.homework.subjectCode }})
            • Due: {{ data.homework.dueDate | date:'mediumDate' }}
            <span *ngIf="data.homework.maxMarks">• Max Marks: {{ data.homework.maxMarks }}</span>
          </p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <div *ngIf="loading" class="loading-state">
          <mat-spinner diameter="40"></mat-spinner>
          <span>Loading student submissions...</span>
        </div>

        <div *ngIf="!loading && submissions.length === 0" class="empty-state">
          <mat-icon>inbox</mat-icon>
          <h3>No submissions received yet</h3>
          <p>Students have not turned in any responses for this assignment.</p>
        </div>

        <div *ngIf="!loading && submissions.length > 0" class="table-container">
          <table mat-table [dataSource]="submissions" class="submissions-table">
            <!-- Student Column -->
            <ng-container matColumnDef="student">
              <th mat-header-cell *matHeaderCellPrefix>Student</th>
              <td mat-cell *matCellDef="let s">
                <div class="student-info">
                  <span class="student-name">{{ s.studentName }}</span>
                  <span class="student-subtext">Adm: {{ s.admissionNumber }} <span *ngIf="s.rollNumber">• Roll: {{ s.rollNumber }}</span></span>
                </div>
              </td>
            </ng-container>

            <!-- Submitted At Column -->
            <ng-container matColumnDef="submittedAt">
              <th mat-header-cell *matHeaderCellPrefix>Submitted At</th>
              <td mat-cell *matCellDef="let s">
                {{ s.submissionDate | date:'short' }}
              </td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellPrefix>Status</th>
              <td mat-cell *matCellDef="let s">
                <span class="status-badge" [attr.data-status]="s.status">
                  {{ s.status }}
                </span>
              </td>
            </ng-container>

            <!-- Attachment / Work Column -->
            <ng-container matColumnDef="work">
              <th mat-header-cell *matHeaderCellPrefix>Student Work</th>
              <td mat-cell *matCellDef="let s">
                <div class="work-col">
                  <span *ngIf="s.submissionText" class="submission-text" [matTooltip]="s.submissionText">
                    {{ s.submissionText }}
                  </span>
                  <a *ngIf="s.attachmentUrl" [href]="s.attachmentUrl" target="_blank" rel="noopener" class="attachment-link">
                    <mat-icon>attach_file</mat-icon> File
                  </a>
                  <span *ngIf="!s.submissionText && !s.attachmentUrl" class="text-muted">—</span>
                </div>
              </td>
            </ng-container>

            <!-- Marks / Feedback Column -->
            <ng-container matColumnDef="evaluation">
              <th mat-header-cell *matHeaderCellPrefix>Evaluation</th>
              <td mat-cell *matCellDef="let s">
                <div *ngIf="s.status === 'EVALUATED'" class="evaluation-info">
                  <span class="marks-pill">{{ s.marksObtained }} / {{ s.maxMarks || data.homework.maxMarks || '—' }}</span>
                  <span *ngIf="s.teacherFeedback" class="feedback-text" [matTooltip]="s.teacherFeedback">"{{ s.teacherFeedback }}"</span>
                </div>
                <span *ngIf="s.status !== 'EVALUATED'" class="text-muted">Not Evaluated</span>
              </td>
            </ng-container>

            <!-- Action Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellPrefix class="text-right">Actions</th>
              <td mat-cell *matCellDef="let s" class="text-right">
                <button mat-flat-button color="primary" class="eval-btn" (click)="openEvaluateDialog(s)">
                  <mat-icon>grading</mat-icon>
                  {{ s.status === 'EVALUATED' ? 'Re-grade' : 'Grade' }}
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close()">Close</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 0;
      min-width: 780px;
      max-width: 900px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px 24px 16px;
      border-bottom: 1px solid #e2e8f0;

      .header-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: #ede9fe;
        color: #7c3aed;
        display: flex;
        align-items: center;
        justify-content: center;

        mat-icon {
          font-size: 28px;
          width: 28px;
          height: 28px;
        }
      }

      .header-text {
        h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
        }

        .subtitle {
          margin: 4px 0 0;
          font-size: 0.85rem;
          color: #64748b;
        }
      }
    }

    .dialog-content {
      padding: 24px;
      max-height: 60vh;
      overflow-y: auto;
    }

    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      gap: 12px;
      color: #64748b;

      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #94a3b8;
      }

      h3 {
        margin: 0;
        font-size: 1.1rem;
        font-weight: 600;
        color: #1e293b;
      }

      p {
        margin: 0;
        font-size: 0.875rem;
      }
    }

    .table-container {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      overflow: hidden;
    }

    .submissions-table {
      width: 100%;

      th {
        background: #f8fafc;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #475569;
        padding: 12px 16px;
      }

      td {
        padding: 12px 16px;
        border-top: 1px solid #f1f5f9;
        font-size: 0.875rem;
      }
    }

    .student-info {
      display: flex;
      flex-direction: column;

      .student-name {
        font-weight: 600;
        color: #0f172a;
      }

      .student-subtext {
        font-size: 0.75rem;
        color: #64748b;
      }
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;

      &[data-status="SUBMITTED"] {
        background: #dcfce7;
        color: #15803d;
      }
      &[data-status="LATE"] {
        background: #fef3c7;
        color: #b45309;
      }
      &[data-status="EVALUATED"] {
        background: #dbeafe;
        color: #1d4ed8;
      }
      &[data-status="PENDING"] {
        background: #f1f5f9;
        color: #64748b;
      }
    }

    .work-col {
      display: flex;
      align-items: center;
      gap: 8px;

      .submission-text {
        max-width: 150px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.8125rem;
        color: #334155;
      }

      .attachment-link {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        color: #3b82f6;
        text-decoration: none;
        font-size: 0.75rem;
        font-weight: 600;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }

        &:hover {
          text-decoration: underline;
        }
      }
    }

    .evaluation-info {
      display: flex;
      flex-direction: column;
      gap: 2px;

      .marks-pill {
        font-weight: 700;
        color: #0f172a;
        font-size: 0.8125rem;
      }

      .feedback-text {
        font-size: 0.75rem;
        color: #64748b;
        max-width: 140px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-style: italic;
      }
    }

    .text-muted {
      color: #94a3b8;
      font-size: 0.8125rem;
    }

    .text-right {
      text-align: right;
    }

    .eval-btn {
      font-size: 0.75rem;
      height: 32px;
      padding: 0 12px;

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
        margin-right: 4px;
      }
    }

    .dialog-actions {
      padding: 12px 24px;
      border-top: 1px solid #e2e8f0;
    }
  `]
})
export class SubmissionsListDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<SubmissionsListDialogComponent>);
  data: { homework: HomeworkDto } = inject(MAT_DIALOG_DATA);
  private homeworkService = inject(HomeworkService);
  private dialog = inject(MatDialog);

  loading = true;
  submissions: HomeworkSubmissionDto[] = [];
  displayedColumns = ['student', 'submittedAt', 'status', 'work', 'evaluation', 'actions'];

  ngOnInit(): void {
    this.loadSubmissions();
  }

  loadSubmissions(): void {
    this.loading = true;
    this.homeworkService.getSubmissions(this.data.homework.id).subscribe({
      next: (subs) => {
        this.submissions = subs;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  openEvaluateDialog(submission: HomeworkSubmissionDto): void {
    const ref = this.dialog.open(EvaluateSubmissionDialogComponent, {
      width: '540px',
      data: { submission }
    });

    ref.afterClosed().subscribe((evaluated: boolean) => {
      if (evaluated) {
        this.loadSubmissions();
      }
    });
  }
}
