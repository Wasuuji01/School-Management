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
  selector: 'app-create-subject-dialog',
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
        <mat-icon class="header-icon">menu_book</mat-icon>
        <div>
          <h2 mat-dialog-title>Add Subject to Catalog</h2>
          <p class="subtitle">Define CBSE curriculum subject with credits and type</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="subject-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Subject Code</mat-label>
              <input matInput formControlName="code" placeholder="e.g. PHY, MAT, ENG" uppercase maxlength="10" />
              <mat-error *ngIf="form.get('code')?.hasError('required')">Subject code is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Subject Type</mat-label>
              <mat-select formControlName="subjectType">
                <mat-option value="THEORY">Theory</mat-option>
                <mat-option value="PRACTICAL">Practical / Lab</mat-option>
                <mat-option value="CO_SCHOLASTIC">Co-Scholastic</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Subject Full Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g. Mathematics Standard" />
            <mat-error *ngIf="form.get('name')?.hasError('required')">Subject name is required</mat-error>
          </mat-form-field>

          <mat-checkbox formControlName="isElective" color="primary">
            Elective Subject (Optional selection for students)
          </mat-checkbox>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">check</mat-icon>
          <span>{{ submitting ? 'Adding...' : 'Add Subject' }}</span>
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
    .subject-form { display: flex; flex-direction: column; gap: var(--spacing-2); padding-top: var(--spacing-2); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3); }
  `]
})
export class CreateSubjectDialogComponent {
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<CreateSubjectDialogComponent>);

  submitting = false;

  form: FormGroup = this.fb.group({
    code: ['', [Validators.required]],
    name: ['', [Validators.required]],
    subjectType: ['THEORY', [Validators.required]],
    isElective: [false]
  });

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const val = this.form.value;

    this.academicService.createSubject({
      code: val.code.trim().toUpperCase(),
      name: val.name.trim(),
      subjectType: val.subjectType,
      isElective: val.isElective
    }).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`Subject '${val.name}' added to catalog.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to add subject.');
      }
    });
  }
}
