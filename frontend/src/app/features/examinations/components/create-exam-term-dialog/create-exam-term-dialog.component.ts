import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';

import { ExaminationService } from '../../../../core/services/examination.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CreateExamTermDto } from '../../../../core/models/examination.model';

@Component({
  selector: 'app-create-exam-term-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>event_note</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Create Examination Cycle</h2>
          <p class="subtitle">Configure a new CBSE examination term or periodic assessment cycle</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="exam-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-2">
              <mat-label>Term Name</mat-label>
              <input matInput formControlName="name" placeholder="e.g. Periodic Test 1 / Half Yearly Exam" />
              <mat-error *ngIf="form.get('name')?.hasError('required')">Term name is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Term Code</mat-label>
              <input matInput formControlName="code" placeholder="e.g. PT1, HY, PT2, ANNUAL" />
              <mat-error *ngIf="form.get('code')?.hasError('required')">Code is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Start Date</mat-label>
              <input matInput [matDatepicker]="pickerStart" formControlName="startDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerStart"></mat-datepicker-toggle>
              <mat-datepicker #pickerStart></mat-datepicker>
              <mat-error *ngIf="form.get('startDate')?.hasError('required')">Start date is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>End Date</mat-label>
              <input matInput [matDatepicker]="pickerEnd" formControlName="endDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerEnd"></mat-datepicker-toggle>
              <mat-datepicker #pickerEnd></mat-datepicker>
              <mat-error *ngIf="form.get('endDate')?.hasError('required')">End date is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Weightage (%)</mat-label>
              <input matInput type="number" formControlName="weightagePercentage" min="1" max="100" />
              <span matTextSuffix>%</span>
              <mat-error *ngIf="form.get('weightagePercentage')?.hasError('required')">Weightage is required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description & Guidelines</mat-label>
            <textarea matInput formControlName="description" rows="3" placeholder="Additional notes or CBSE syllabus scope for this term..."></textarea>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button mat-dialog-close [disabled]="loading">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || loading" (click)="onSubmit()">
          <span *ngIf="!loading">Create Exam Term</span>
          <span *ngIf="loading">Creating...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 8px 16px;
      max-width: 620px;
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
    .exam-form {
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
    .full-width {
      width: 100%;
    }
    .dialog-actions {
      padding-top: 16px;
      gap: 8px;
    }
  `]
})
export class CreateExamTermDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateExamTermDialogComponent>);
  private examService = inject(ExaminationService);
  private notification = inject(NotificationService);
  public data: { academicYearId: number } = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  loading = false;

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      code: ['', Validators.required],
      startDate: [new Date(), Validators.required],
      endDate: [new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), Validators.required],
      weightagePercentage: [40, [Validators.required, Validators.min(1), Validators.max(100)]],
      description: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    const formVal = this.form.value;

    const dto: CreateExamTermDto = {
      academicYearId: this.data.academicYearId,
      name: formVal.name,
      code: formVal.code,
      startDate: formVal.startDate instanceof Date ? formVal.startDate.toISOString().split('T')[0] : formVal.startDate,
      endDate: formVal.endDate instanceof Date ? formVal.endDate.toISOString().split('T')[0] : formVal.endDate,
      weightagePercentage: formVal.weightagePercentage,
      description: formVal.description
    };

    this.examService.createTerm(dto).subscribe({
      next: (created) => {
        this.notification.success('Exam term cycle created successfully');
        this.dialogRef.close(created);
      },
      error: (err) => {
        this.loading = false;
        this.notification.error(err.error?.message || 'Failed to create exam term');
      }
    });
  }
}
