import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';

import { ExaminationService } from '../../../../core/services/examination.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CreateExamAssessmentDto, AssessmentType } from '../../../../core/models/examination.model';
import { SchoolClass, Subject } from '../../../../core/models/academic.model';

@Component({
  selector: 'app-create-assessment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>quiz</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Setup Assessment Component</h2>
          <p class="subtitle">Configure theory or internal evaluation paper for this examination term</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="assessment-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Subject</mat-label>
              <mat-select formControlName="subjectId">
                <mat-option *ngFor="let s of data.subjects" [value]="s.id">
                  {{ s.name }} ({{ s.code }})
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('subjectId')?.hasError('required')">Subject is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Evaluation Type</mat-label>
              <mat-select formControlName="assessmentType" (selectionChange)="onTypeChange($event.value)">
                <mat-option value="THEORY">Theory (Written)</mat-option>
                <mat-option value="INTERNAL_ASSESSMENT">Internal Assessment</mat-option>
                <mat-option value="PRACTICAL">Practical / Lab</mat-option>
                <mat-option value="PROJECT">Project / Viva</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-2">
              <mat-label>Assessment Name</mat-label>
              <input matInput formControlName="assessmentName" placeholder="e.g. Theory Paper / ASL Portfolio" />
              <mat-error *ngIf="form.get('assessmentName')?.hasError('required')">Name is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Exam Date</mat-label>
              <input matInput [matDatepicker]="examPicker" formControlName="examDate" />
              <mat-datepicker-toggle matIconSuffix [for]="examPicker"></mat-datepicker-toggle>
              <mat-datepicker #examPicker></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Maximum Marks</mat-label>
              <input matInput type="number" formControlName="maxMarks" (input)="onMaxMarksChange()" />
              <mat-error *ngIf="form.get('maxMarks')?.hasError('required')">Max marks is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Passing Marks (33%)</mat-label>
              <input matInput type="number" formControlName="passMarks" />
              <mat-error *ngIf="form.get('passMarks')?.hasError('required')">Pass marks is required</mat-error>
            </mat-form-field>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button mat-dialog-close [disabled]="loading">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || loading" (click)="onSubmit()">
          <span *ngIf="!loading">Add Assessment Paper</span>
          <span *ngIf="loading">Adding...</span>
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
      margin-bottom: 20px;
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
        h2 { margin: 0; font-size: 1.25rem; font-weight: 700; color: #1e293b; }
        .subtitle { margin: 2px 0 0 0; font-size: 0.85rem; color: #64748b; }
      }
    }
    .assessment-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .form-row {
      display: flex;
      gap: 12px;
      .flex-1 { flex: 1; }
      .flex-2 { flex: 2; }
    }
    .dialog-actions {
      padding-top: 16px;
      gap: 8px;
    }
  `]
})
export class CreateAssessmentDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateAssessmentDialogComponent>);
  private examService = inject(ExaminationService);
  private notification = inject(NotificationService);

  public data: {
    termId: number;
    classId: number;
    subjects: Subject[];
  } = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  loading = false;

  ngOnInit(): void {
    this.form = this.fb.group({
      subjectId: ['', Validators.required],
      assessmentType: ['THEORY', Validators.required],
      assessmentName: ['Theory Examination', Validators.required],
      examDate: [new Date()],
      maxMarks: [80, [Validators.required, Validators.min(1)]],
      passMarks: [26.4, [Validators.required, Validators.min(0)]]
    });
  }

  onTypeChange(type: AssessmentType): void {
    if (type === 'THEORY') {
      this.form.patchValue({
        assessmentName: 'Theory Examination',
        maxMarks: 80,
        passMarks: 26.4
      });
    } else if (type === 'INTERNAL_ASSESSMENT') {
      this.form.patchValue({
        assessmentName: 'Internal Assessment',
        maxMarks: 20,
        passMarks: 6.6
      });
    } else if (type === 'PRACTICAL') {
      this.form.patchValue({
        assessmentName: 'Practical Examination',
        maxMarks: 20,
        passMarks: 6.6
      });
    }
  }

  onMaxMarksChange(): void {
    const max = this.form.get('maxMarks')?.value;
    if (max && max > 0) {
      const pass = Math.round(max * 0.33 * 10) / 10;
      this.form.patchValue({ passMarks: pass });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    const formVal = this.form.value;

    const dto: CreateExamAssessmentDto = {
      examTermId: this.data.termId,
      classId: this.data.classId,
      subjectId: formVal.subjectId,
      assessmentName: formVal.assessmentName,
      assessmentType: formVal.assessmentType,
      maxMarks: formVal.maxMarks,
      passMarks: formVal.passMarks,
      examDate: formVal.examDate instanceof Date ? formVal.examDate.toISOString().split('T')[0] : formVal.examDate
    };

    this.examService.createAssessment(dto).subscribe({
      next: (created) => {
        this.notification.success('Assessment paper added successfully');
        this.dialogRef.close(created);
      },
      error: (err) => {
        this.loading = false;
        this.notification.error(err.error?.message || 'Failed to setup assessment paper');
      }
    });
  }
}
