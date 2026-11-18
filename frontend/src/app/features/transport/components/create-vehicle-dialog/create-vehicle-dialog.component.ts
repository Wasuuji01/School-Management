import { Component, inject, OnInit } from '@angular/core';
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

import { TransportService } from '../../../../core/services/transport.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CreateVehicleDto, VehicleStatus } from '../../../../core/models/transport.model';

@Component({
  selector: 'app-create-vehicle-dialog',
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
          <mat-icon>directions_bus</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Add Vehicle to Transport Fleet</h2>
          <p class="subtitle">Register school bus details, crew contacts, and compliance dates</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="vehicle-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Registration Number</mat-label>
              <input matInput formControlName="registrationNumber" placeholder="e.g. DL-01-AB-1234" />
              <mat-error *ngIf="form.get('registrationNumber')?.hasError('required')">Registration number is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-2">
              <mat-label>Make & Model</mat-label>
              <input matInput formControlName="model" placeholder="e.g. Tata Starbus Ultra 40-Seater" />
              <mat-error *ngIf="form.get('model')?.hasError('required')">Model is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Passenger Capacity</mat-label>
              <input matInput type="number" formControlName="capacity" min="1" max="100" />
              <mat-error *ngIf="form.get('capacity')?.hasError('required')">Capacity is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Driver Name</mat-label>
              <input matInput formControlName="driverName" placeholder="Full name of driver" />
              <mat-error *ngIf="form.get('driverName')?.hasError('required')">Driver name is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Driver Phone Number</mat-label>
              <input matInput formControlName="driverPhone" placeholder="10-digit mobile" />
              <mat-error *ngIf="form.get('driverPhone')?.hasError('required')">Driver phone is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Driver License No.</mat-label>
              <input matInput formControlName="driverLicense" placeholder="DL-..." />
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Helper / Conductor Name</mat-label>
              <input matInput formControlName="helperName" placeholder="Full name of helper" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Helper Phone</mat-label>
              <input matInput formControlName="helperPhone" placeholder="10-digit mobile" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Fleet Status</mat-label>
              <mat-select formControlName="status">
                <mat-option value="ACTIVE">Active in Service</mat-option>
                <mat-option value="MAINTENANCE">Under Maintenance</mat-option>
                <mat-option value="INACTIVE">Inactive / Decommissioned</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Insurance Expiry Date</mat-label>
              <input matInput [matDatepicker]="pickerInsurance" formControlName="insuranceExpiry" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerInsurance"></mat-datepicker-toggle>
              <mat-datepicker #pickerInsurance></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Fitness Certificate Expiry</mat-label>
              <input matInput [matDatepicker]="pickerFitness" formControlName="fitnessExpiry" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerFitness"></mat-datepicker-toggle>
              <mat-datepicker #pickerFitness></mat-datepicker>
            </mat-form-field>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Register Vehicle</span>
          <span *ngIf="submitting">Saving...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 0;
      min-width: 640px;
      max-width: 760px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px 24px 16px;
      border-bottom: 1px solid #e2e8f0;

      .header-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: #fef3c7;
        color: #b45309;
        display: flex;
        align-items: center;
        justify-content: center;

        mat-icon {
          font-size: 28px;
          width: 28px;
          height: 28px;
        }
      }

      .header-text {
        h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
        }

        .subtitle {
          margin: 4px 0 0;
          font-size: 0.85rem;
          color: #64748b;
        }
      }
    }

    .dialog-content {
      padding: 24px;
      max-height: 70vh;
      overflow-y: auto;
    }

    .vehicle-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .flex-1 {
      flex: 1;
    }

    .flex-2 {
      flex: 2;
    }

    .dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      gap: 12px;
    }
  `]
})
export class CreateVehicleDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<CreateVehicleDialogComponent>);
  private fb = inject(FormBuilder);
  private transportService = inject(TransportService);
  private notification = inject(NotificationService);

  submitting = false;
  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      registrationNumber: ['', [Validators.required, Validators.maxLength(50)]],
      model: ['', Validators.required],
      capacity: [40, [Validators.required, Validators.min(1), Validators.max(100)]],
      driverName: ['', Validators.required],
      driverPhone: ['', [Validators.required, Validators.maxLength(20)]],
      driverLicense: [''],
      helperName: [''],
      helperPhone: [''],
      status: ['ACTIVE' as VehicleStatus, Validators.required],
      insuranceExpiry: [null],
      fitnessExpiry: [null]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const val = this.form.value;

    const dto: CreateVehicleDto = {
      registrationNumber: val.registrationNumber,
      model: val.model,
      capacity: val.capacity,
      driverName: val.driverName,
      driverPhone: val.driverPhone,
      driverLicense: val.driverLicense || undefined,
      helperName: val.helperName || undefined,
      helperPhone: val.helperPhone || undefined,
      status: val.status,
      insuranceExpiry: val.insuranceExpiry instanceof Date ? val.insuranceExpiry.toISOString().split('T')[0] : val.insuranceExpiry,
      fitnessExpiry: val.fitnessExpiry instanceof Date ? val.fitnessExpiry.toISOString().split('T')[0] : val.fitnessExpiry
    };

    this.transportService.createVehicle(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Vehicle registered successfully');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to register vehicle');
      }
    });
  }
}
