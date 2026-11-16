import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AcademicService } from '../../../../core/services/academic.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-create-academic-year-dialog',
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
        <mat-icon class="header-icon">event_available</mat-icon>
        <div>
          <h2 mat-dialog-title>Create Academic Session</h2>
          <p class="subtitle">Define institutional academic year dates and status</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="academic-form">
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Session Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g. 2027-2028" />
            <mat-icon matPrefix>calendar_today</mat-icon>
            <mat-error *ngIf="form.get('name')?.hasError('required')">Session name is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Start Date</mat-label>
              <input matInput type="date" formControlName="startDate" />
              <mat-error *ngIf="form.get('startDate')?.hasError('required')">Start date is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>End Date</mat-label>
              <input matInput type="date" formControlName="endDate" />
              <mat-error *ngIf="form.get('endDate')?.hasError('required')">End date is required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Initial Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="ACTIVE">Active</mat-option>
              <mat-option value="UPCOMING">Upcoming</mat-option>
              <mat-option value="CLOSED">Closed</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-checkbox formControlName="isCurrent" color="primary">
            Set as current active institutional session
          </mat-checkbox>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">check</mat-icon>
          <span>{{ submitting ? 'Saving...' : 'Create Session' }}</span>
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
    .academic-form { display: flex; flex-direction: column; gap: var(--spacing-2); padding-top: var(--spacing-2); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3); }
  `]
})
export class CreateAcademicYearDialogComponent {
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<CreateAcademicYearDialogComponent>);

  submitting = false;

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    startDate: ['', [Validators.required]],
    endDate: ['', [Validators.required]],
    status: ['UPCOMING', [Validators.required]],
    isCurrent: [false]
  });

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const value = this.form.value;

    this.academicService.createAcademicYear(value).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`Academic year '${value.name}' created successfully.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to create academic year.');
      }
    });
  }
}
