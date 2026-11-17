import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

import { HomeworkService } from '../../../../core/services/homework.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EvaluateSubmissionDto, HomeworkSubmissionDto } from '../../../../core/models/homework.model';

@Component({
  selector: 'app-evaluate-submission-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>rate_review</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Evaluate Student Submission</h2>
          <p class="subtitle">{{ data.submission.studentName }} ({{ data.submission.admissionNumber }}) — {{ data.submission.homeworkTitle }}</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <!-- STUDENT RESPONSE DETAILS -->
        <div class="submission-preview-card">
          <div class="preview-meta">
            <span>Submitted On: {{ data.submission.submissionDate | date:'medium' }}</span>
            <span class="status-pill" [attr.data-status]="data.submission.status">{{ data.submission.status }}</span>
          </div>
          <div class="preview-body" *ngIf="data.submission.submissionText">
            <strong>Student Notes / Answer:</strong>
            <p>{{ data.submission.submissionText }}</p>
          </div>
          <div class="preview-attachment" *ngIf="data.submission.attachmentUrl">
            <mat-icon>attachment</mat-icon>
            <a [href]="data.submission.attachmentUrl" target="_blank" rel="noopener">View Uploaded Attachment</a>
          </div>
        </div>

        <!-- EVALUATION FORM -->
        <form [formGroup]="form" class="eval-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Marks Obtained</mat-label>
              <input matInput type="number" formControlName="marksObtained" min="0" [max]="data.submission.maxMarks || 100" />
              <span matTextSuffix *ngIf="data.submission.maxMarks">/ {{ data.submission.maxMarks }}</span>
              <mat-error *ngIf="form.get('marksObtained')?.hasError('required')">Marks is required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Teacher Remarks & Feedback</mat-label>
            <textarea matInput formControlName="feedback" rows="3" placeholder="Provide constructive comments or areas of improvement..."></textarea>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button mat-dialog-close [disabled]="loading">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || loading" (click)="onSubmit()">
          <span *ngIf="!loading">Submit Evaluation</span>
          <span *ngIf="loading">Saving...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 8px 16px;
      max-width: 580px;
    }
    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
      .header-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background: rgba(30, 58, 138, 0.1);
        color: #1e3a8a;
        display: flex;
        align-items: center;
        justify-content: center;
        mat-icon { font-size: 24px; width: 24px; height: 24px; }
      }
      .header-text {
        h2 { margin: 0; font-size: 1.2rem; font-weight: 700; color: #1e293b; }
        .subtitle { margin: 2px 0 0 0; font-size: 0.82rem; color: #64748b; }
      }
    }
    .submission-preview-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 16px;
      .preview-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.8rem;
        color: #64748b;
        margin-bottom: 8px;
      }
      .preview-body {
        font-size: 0.85rem;
        p { margin: 4px 0 0 0; color: #334155; }
      }
      .preview-attachment {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        font-size: 0.82rem;
        mat-icon { font-size: 18px; width: 18px; height: 18px; color: #1e3a8a; }
        a { color: #1e3a8a; text-decoration: underline; font-weight: 600; }
      }
    }
    .status-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      &[data-status="SUBMITTED"] { background: #e0f2fe; color: #0369a1; }
      &[data-status="LATE"] { background: #fef9c3; color: #a16207; }
      &[data-status="EVALUATED"] { background: #dcfce7; color: #15803d; }
    }
    .eval-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .form-row {
      display: flex;
      gap: 12px;
      .flex-1 { flex: 1; }
    }
    .full-width {
      width: 100%;
    }
    .dialog-actions {
      padding-top: 16px;
      gap: 8px;
    }
  `]
})
export class EvaluateSubmissionDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<EvaluateSubmissionDialogComponent>);
  private homeworkService = inject(HomeworkService);
  private notification = inject(NotificationService);

  public data: { submission: HomeworkSubmissionDto } = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  loading = false;

  ngOnInit(): void {
    this.form = this.fb.group({
      marksObtained: [this.data.submission.marksObtained ?? '', [Validators.required, Validators.min(0)]],
      feedback: [this.data.submission.teacherFeedback ?? '']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    const dto: EvaluateSubmissionDto = {
      marksObtained: this.form.value.marksObtained,
      feedback: this.form.value.feedback
    };

    this.homeworkService.evaluateSubmission(this.data.submission.id, dto).subscribe({
      next: (res) => {
        this.notification.success('Submission evaluated successfully');
        this.dialogRef.close(res);
      },
      error: (err) => {
        this.loading = false;
        this.notification.error(err.error?.message || 'Failed to evaluate submission');
      }
    });
  }
}
