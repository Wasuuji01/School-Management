import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AcademicService } from '../../../../core/services/academic.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { SchoolClass, Subject } from '../../../../core/models/academic.model';

export interface AssignSubjectDialogData {
  schoolClass: SchoolClass;
}

@Component({
  selector: 'app-assign-subject-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <mat-icon class="header-icon">add_task</mat-icon>
        <div>
          <h2 mat-dialog-title>Map Subject to {{ data.schoolClass.name }}</h2>
          <p class="subtitle">Set up weekly periods and credits for this curriculum</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="assign-form">
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Select Subject</mat-label>
            <mat-select formControlName="subjectId">
              @for (subj of availableSubjects; track subj.id) {
                <mat-option [value]="subj.id">
                  {{ subj.name }} ({{ subj.code }}) — {{ subj.subjectType }}
                </mat-option>
              }
            </mat-select>
            <mat-error *ngIf="form.get('subjectId')?.hasError('required')">Subject selection is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Periods / Week</mat-label>
              <input matInput type="number" formControlName="weeklyPeriods" min="1" max="15" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Max Marks / Credits</mat-label>
              <input matInput type="number" formControlName="credits" min="10" max="200" />
            </mat-form-field>
          </div>

          <mat-checkbox formControlName="compulsory" color="primary">
            Compulsory Subject for all students in this class
          </mat-checkbox>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">check</mat-icon>
          <span>{{ submitting ? 'Mapping...' : 'Assign Subject' }}</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container { padding: var(--spacing-4); min-width: 440px; }
    .dialog-header {
      display: flex; align-items: center; gap: var(--spacing-3); margin-bottom: var(--spacing-3);
      .header-icon { font-size: 32px; width: 32px; height: 32px; color: var(--color-primary); }
      h2 { margin: 0; font-size: var(--font-size-lg); font-weight: 600; }
      .subtitle { margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary); }
    }
    .assign-form { display: flex; flex-direction: column; gap: var(--spacing-2); padding-top: var(--spacing-2); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3); }
  `]
})
export class AssignSubjectDialogComponent implements OnInit {
  readonly data: AssignSubjectDialogData = inject(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<AssignSubjectDialogComponent>);

  availableSubjects: Subject[] = [];
  submitting = false;

  form: FormGroup = this.fb.group({
    subjectId: [null, [Validators.required]],
    weeklyPeriods: [5, [Validators.required, Validators.min(1)]],
    credits: [100, [Validators.required, Validators.min(10)]],
    compulsory: [true]
  });

  ngOnInit(): void {
    this.academicService.getSubjects().subscribe({
      next: res => this.availableSubjects = res.data || []
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const val = this.form.value;

    this.academicService.assignSubject(this.data.schoolClass.id, {
      subjectId: val.subjectId,
      weeklyPeriods: val.weeklyPeriods,
      credits: val.credits,
      compulsory: val.compulsory
    }).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`Subject assigned to ${this.data.schoolClass.name}.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to assign subject.');
      }
    });
  }
}
