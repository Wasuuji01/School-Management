import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AcademicService } from '../../../../core/services/academic.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-create-class-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <mat-icon class="header-icon">school</mat-icon>
        <div>
          <h2 mat-dialog-title>Create Academic Class</h2>
          <p class="subtitle">Add a class to the school directory</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="class-form">
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Class Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g. Class XI" />
            <mat-icon matPrefix>class</mat-icon>
            <mat-error *ngIf="form.get('name')?.hasError('required')">Class name is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Numeric Grade</mat-label>
              <input matInput type="number" formControlName="numericGrade" placeholder="0 for Pre-Primary, 1-12" min="0" max="12" />
              <mat-error *ngIf="form.get('numericGrade')?.hasError('required')">Numeric grade is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Display Order</mat-label>
              <input matInput type="number" formControlName="displayOrder" min="1" max="99" />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>CBSE Stage</mat-label>
            <mat-select formControlName="stage">
              <mat-option value="FOUNDATIONAL">Foundational (Nursery – UKG, Grade 1–2)</mat-option>
              <mat-option value="PREPARATORY">Preparatory (Grade 3–5)</mat-option>
              <mat-option value="MIDDLE">Middle (Grade 6–8)</mat-option>
              <mat-option value="SECONDARY">Secondary (Grade 9–10)</mat-option>
              <mat-option value="SENIOR_SECONDARY">Senior Secondary (Grade 11–12)</mat-option>
            </mat-select>
            <mat-error *ngIf="form.get('stage')?.hasError('required')">School stage is required</mat-error>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">check</mat-icon>
          <span>{{ submitting ? 'Creating...' : 'Create Class' }}</span>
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
    .class-form { display: flex; flex-direction: column; gap: var(--spacing-2); padding-top: var(--spacing-2); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3); }
  `]
})
export class CreateClassDialogComponent {
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<CreateClassDialogComponent>);

  submitting = false;

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    numericGrade: [1, [Validators.required]],
    stage: ['FOUNDATIONAL', [Validators.required]],
    displayOrder: [1]
  });

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const value = this.form.value;

    this.academicService.createClass(value).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`Class '${value.name}' created successfully.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to create class.');
      }
    });
  }
}
