import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { StaffService } from '../../../../core/services/staff.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Department, EmploymentType, StaffStatus } from '../../../../core/models/staff.model';

@Component({
  selector: 'app-create-staff-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatTabsModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>badge</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Onboard Staff Member</h2>
          <p class="subtitle">Add teaching faculty or administrative staff into institutional payroll and ERP</p>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="staffForm" (ngSubmit)="onSubmit()">
        <mat-dialog-content class="dialog-content">
          <mat-tab-group animationDuration="200ms">
            <!-- TAB 1: BASIC & PROFESSIONAL -->
            <mat-tab label="Personal & Employment">
              <div class="tab-content">
                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>First Name</mat-label>
                    <input matInput formControlName="firstName" placeholder="e.g. Meenakshi" required />
                    <mat-error *ngIf="staffForm.get('firstName')?.hasError('required')">First name is required</mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Last Name</mat-label>
                    <input matInput formControlName="lastName" placeholder="e.g. Sundaram" required />
                    <mat-error *ngIf="staffForm.get('lastName')?.hasError('required')">Last name is required</mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Official Email</mat-label>
                    <input matInput type="email" formControlName="email" placeholder="e.g. m.sundaram@school.edu" required />
                    <mat-error *ngIf="staffForm.get('email')?.hasError('required')">Email is required</mat-error>
                    <mat-error *ngIf="staffForm.get('email')?.hasError('email')">Invalid email address</mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Contact Phone</mat-label>
                    <input matInput formControlName="phone" placeholder="e.g. 9876543210" required />
                    <mat-error *ngIf="staffForm.get('phone')?.hasError('required')">Phone is required</mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Employee Code</mat-label>
                    <input matInput formControlName="employeeCode" placeholder="Auto-generated if empty" />
                    <mat-hint>e.g. EMP-001</mat-hint>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Department</mat-label>
                    <mat-select formControlName="department" required>
                      <mat-option *ngFor="let dep of departments" [value]="dep">{{ dep }}</mat-option>
                    </mat-select>
                    <mat-error *ngIf="staffForm.get('department')?.hasError('required')">Department is required</mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Designation</mat-label>
                    <input matInput formControlName="designation" placeholder="e.g. PGT Physics, Vice Principal" required />
                    <mat-error *ngIf="staffForm.get('designation')?.hasError('required')">Designation is required</mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Employment Type</mat-label>
                    <mat-select formControlName="employmentType" required>
                      <mat-option *ngFor="let emp of employmentTypes" [value]="emp">{{ emp }}</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Joining Date</mat-label>
                    <input matInput [matDatepicker]="joinPicker" formControlName="joiningDate" />
                    <mat-datepicker-toggle matIconSuffix [for]="joinPicker"></mat-datepicker-toggle>
                    <mat-datepicker #joinPicker></mat-datepicker>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Highest Qualification</mat-label>
                    <input matInput formControlName="qualification" placeholder="e.g. M.Sc, B.Ed" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Experience (Years)</mat-label>
                    <input matInput type="number" formControlName="experienceYears" min="0" />
                  </mat-form-field>
                </div>
              </div>
            </mat-tab>

            <!-- TAB 2: STATUTORY & BANKING -->
            <mat-tab label="Statutory & Banking">
              <div class="tab-content">
                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Aadhaar Number</mat-label>
                    <input matInput formControlName="aadhaarNumber" placeholder="12-digit UID" maxlength="12" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>PAN Number</mat-label>
                    <input matInput formControlName="panNumber" placeholder="10-character PAN" maxlength="10" />
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Provident Fund (PF) No</mat-label>
                    <input matInput formControlName="pfNumber" placeholder="e.g. MH/BAN/12345/..." />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>ESI Number</mat-label>
                    <input matInput formControlName="esiNumber" placeholder="e.g. 3100012345..." />
                  </mat-form-field>
                </div>

                <div class="section-divider">
                  <span>Salary Account Details</span>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Bank Name</mat-label>
                    <input matInput formControlName="bankName" placeholder="e.g. State Bank of India" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Bank Account Number</mat-label>
                    <input matInput formControlName="bankAccountNumber" placeholder="Account Number" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>IFSC Code</mat-label>
                    <input matInput formControlName="bankIfsc" placeholder="e.g. SBIN0001234" maxlength="11" />
                  </mat-form-field>
                </div>

                <div class="section-divider">
                  <span>Emergency Contact</span>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Emergency Contact Name</mat-label>
                    <input matInput formControlName="emergencyContactName" placeholder="e.g. Spouse, Parent" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Emergency Contact Phone</mat-label>
                    <input matInput formControlName="emergencyContactPhone" placeholder="e.g. 9876543210" />
                  </mat-form-field>
                </div>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-button type="button" mat-dialog-close>Cancel</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="staffForm.invalid || isSubmitting()">
            <mat-icon>{{ isSubmitting() ? 'hourglass_top' : 'check' }}</mat-icon>
            <span>{{ isSubmitting() ? 'Saving...' : 'Add Staff Member' }}</span>
          </button>
        </mat-dialog-actions>
      </form>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 680px;
      max-width: 95vw;
    }
    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-color, #e2e8f0);
    }
    .header-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      background: #f0fdf4;
      color: #16a34a;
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
      color: var(--text-primary, #0f172a);
    }
    .subtitle {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--text-secondary, #64748b);
    }
    .close-button {
      color: var(--text-tertiary, #94a3b8);
    }
    .dialog-content {
      padding: 12px 20px 20px;
      max-height: 70vh;
      overflow-y: auto;
    }
    .tab-content {
      padding: 16px 0 8px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .form-row {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .flex-1 {
      flex: 1;
    }
    .section-divider {
      position: relative;
      text-align: center;
      margin: 8px 0;
    }
    .section-divider::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      width: 100%;
      height: 1px;
      background: #e2e8f0;
      z-index: 1;
    }
    .section-divider span {
      position: relative;
      z-index: 2;
      background: #ffffff;
      padding: 0 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
    }
    .dialog-actions {
      padding: 12px 20px;
      border-top: 1px solid var(--border-color, #e2e8f0);
    }
  `]
})
export class CreateStaffDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateStaffDialogComponent>);
  private staffService = inject(StaffService);
  private notify = inject(NotificationService);

  isSubmitting = signal(false);

  departments = Object.values(Department);
  employmentTypes = Object.values(EmploymentType);

  staffForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    employeeCode: [''],
    department: [Department.ACADEMICS, [Validators.required]],
    designation: ['', [Validators.required]],
    employmentType: [EmploymentType.PERMANENT, [Validators.required]],
    qualification: [''],
    experienceYears: [0],
    joiningDate: [new Date()],
    aadhaarNumber: [''],
    panNumber: [''],
    pfNumber: [''],
    esiNumber: [''],
    bankName: [''],
    bankAccountNumber: [''],
    bankIfsc: [''],
    emergencyContactName: [''],
    emergencyContactPhone: ['']
  });

  onSubmit(): void {
    if (this.staffForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    const formVal = this.staffForm.value;

    const joinDate = formVal.joiningDate instanceof Date
      ? formVal.joiningDate.toISOString().split('T')[0]
      : formVal.joiningDate;

    const payload = {
      ...formVal,
      joiningDate: joinDate
    };

    this.staffService.createStaff(payload).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res.success) {
          this.notify.success(`Staff member ${res.data.fullName} registered (${res.data.employeeCode})`);
          this.dialogRef.close(true);
        } else {
          this.notify.error(res.message || 'Staff registration failed');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notify.error(err.error?.message || 'Failed to register staff');
      }
    });
  }
}
