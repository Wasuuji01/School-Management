import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';

import { FinanceService } from '../../../../core/services/finance.service';
import { AcademicService } from '../../../../core/services/academic.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { FeeHeadDto } from '../../../../core/models/finance.model';
import { SchoolClass, AcademicYear } from '../../../../core/models/academic.model';

@Component({
  selector: 'app-create-fee-structure-dialog',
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
          <mat-icon>account_balance</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Configure Class Fee Rate</h2>
          <p class="subtitle">Set the amount and due date for a fee head per class level</p>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="structForm" (ngSubmit)="onSubmit()">
        <mat-dialog-content class="dialog-content">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Academic Year</mat-label>
              <mat-select formControlName="academicYearId" required>
                <mat-option *ngFor="let y of academicYears()" [value]="y.id">
                  {{ y.name }} {{ y.isCurrent ? '(Current)' : '' }}
                </mat-option>
              </mat-select>
              <mat-error *ngIf="structForm.get('academicYearId')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Target Class</mat-label>
              <mat-select formControlName="classId" required>
                <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
              </mat-select>
              <mat-error *ngIf="structForm.get('classId')?.hasError('required')">Required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Fee Head</mat-label>
            <mat-select formControlName="feeHeadId" required>
              <mat-option *ngFor="let h of feeHeads()" [value]="h.id">
                {{ h.name }} ({{ h.code }}) - {{ h.feePeriod }}
              </mat-option>
            </mat-select>
            <mat-error *ngIf="structForm.get('feeHeadId')?.hasError('required')">Fee Head is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Amount (₹)</mat-label>
              <input matInput type="number" formControlName="amount" min="0" step="50" placeholder="e.g. 4500.00" required />
              <mat-error *ngIf="structForm.get('amount')?.hasError('required')">Amount is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Due Date</mat-label>
              <input matInput [matDatepicker]="duePicker" formControlName="dueDate" />
              <mat-datepicker-toggle matIconSuffix [for]="duePicker"></mat-datepicker-toggle>
              <mat-datepicker #duePicker></mat-datepicker>
            </mat-form-field>
          </div>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-button type="button" mat-dialog-close>Cancel</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="structForm.invalid || isSubmitting()">
            <mat-icon>{{ isSubmitting() ? 'hourglass_top' : 'check' }}</mat-icon>
            <span>{{ isSubmitting() ? 'Saving...' : 'Set Fee Rate' }}</span>
          </button>
        </mat-dialog-actions>
      </form>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 540px;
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
export class CreateFeeStructureDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateFeeStructureDialogComponent>);
  private financeService = inject(FinanceService);
  private academicService = inject(AcademicService);
  private notify = inject(NotificationService);

  isSubmitting = signal(false);
  classes = signal<SchoolClass[]>([]);
  feeHeads = signal<FeeHeadDto[]>([]);
  academicYears = signal<AcademicYear[]>([]);

  structForm: FormGroup = this.fb.group({
    academicYearId: [null, [Validators.required]],
    classId: [null, [Validators.required]],
    feeHeadId: [null, [Validators.required]],
    amount: [null, [Validators.required, Validators.min(0)]],
    dueDate: [new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)]
  });

  ngOnInit(): void {
    this.loadPrerequisites();
  }

  private loadPrerequisites(): void {
    this.academicService.getAcademicYears().subscribe({
      next: (res) => {
        if (res.success) {
          this.academicYears.set(res.data);
          const current = res.data.find(y => y.isCurrent);
          if (current) {
            this.structForm.patchValue({ academicYearId: current.id });
          }
        }
      }
    });

    this.academicService.getClasses().subscribe({
      next: (res) => {
        if (res.success) {
          this.classes.set(res.data);
        }
      }
    });

    this.financeService.getFeeHeads().subscribe({
      next: (res) => {
        if (res.success) {
          this.feeHeads.set(res.data);
        }
      }
    });
  }

  onSubmit(): void {
    if (this.structForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    const formVal = this.structForm.value;

    const formattedDueDate = formVal.dueDate instanceof Date
      ? formVal.dueDate.toISOString().split('T')[0]
      : formVal.dueDate;

    const payload = {
      ...formVal,
      dueDate: formattedDueDate
    };

    this.financeService.createFeeStructure(payload).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res.success) {
          this.notify.success(`Fee structure configured (₹${res.data.amount})`);
          this.dialogRef.close(true);
        } else {
          this.notify.error(res.message || 'Configuration failed');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notify.error(err.error?.message || 'Failed to configure fee structure');
      }
    });
  }
}
