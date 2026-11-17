import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';

import { FinanceService } from '../../../../core/services/finance.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { FeePeriod } from '../../../../core/models/finance.model';

@Component({
  selector: 'app-create-fee-head-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>category</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Create Fee Head</h2>
          <p class="subtitle">Define an institutional fee component (e.g. Tuition, Transport, Lab)</p>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="headForm" (ngSubmit)="onSubmit()">
        <mat-dialog-content class="dialog-content">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Fee Head Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g. Science Laboratory Fee" required />
            <mat-error *ngIf="headForm.get('name')?.hasError('required')">Name is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Short Code</mat-label>
              <input matInput formControlName="code" placeholder="e.g. SCI_LAB" required />
              <mat-error *ngIf="headForm.get('code')?.hasError('required')">Code is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Collection Frequency</mat-label>
              <mat-select formControlName="feePeriod" required>
                <mat-option *ngFor="let p of feePeriods" [value]="p">{{ p }}</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="2" placeholder="Purpose and applicability..."></textarea>
          </mat-form-field>

          <mat-checkbox formControlName="refundable" color="primary">
            Caution Money / Refundable Component
          </mat-checkbox>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-button type="button" mat-dialog-close>Cancel</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="headForm.invalid || isSubmitting()">
            <mat-icon>{{ isSubmitting() ? 'hourglass_top' : 'check' }}</mat-icon>
            <span>{{ isSubmitting() ? 'Creating...' : 'Create Fee Head' }}</span>
          </button>
        </mat-dialog-actions>
      </form>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 520px;
      max-width: 95vw;
    }
    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
    }
    .header-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      background: #eff6ff;
      color: #2563eb;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .header-text {
      flex: 1;
    }
    .header-text h2 {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: #0f172a;
    }
    .subtitle {
      margin: 2px 0 0 0;
      font-size: 0.8125rem;
      color: #64748b;
    }
    .close-button {
      color: #94a3b8;
    }
    .dialog-content {
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .form-row {
      display: flex;
      gap: 12px;
    }
    .flex-1 {
      flex: 1;
    }
    .full-width {
      width: 100%;
    }
    .dialog-actions {
      padding: 12px 20px;
      border-top: 1px solid #e2e8f0;
    }
  `]
})
export class CreateFeeHeadDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateFeeHeadDialogComponent>);
  private financeService = inject(FinanceService);
  private notify = inject(NotificationService);

  isSubmitting = signal(false);
  feePeriods = Object.values(FeePeriod);

  headForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    code: ['', [Validators.required, Validators.maxLength(50)]],
    description: [''],
    feePeriod: [FeePeriod.MONTHLY, [Validators.required]],
    refundable: [false]
  });

  onSubmit(): void {
    if (this.headForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.financeService.createFeeHead(this.headForm.value).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res.success) {
          this.notify.success(`Fee head ${res.data.name} (${res.data.code}) created`);
          this.dialogRef.close(true);
        } else {
          this.notify.error(res.message || 'Failed to create fee head');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notify.error(err.error?.message || 'Failed to create fee head');
      }
    });
  }
}
