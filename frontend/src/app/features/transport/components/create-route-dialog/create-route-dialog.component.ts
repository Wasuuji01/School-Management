import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

import { TransportService } from '../../../../core/services/transport.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CreateTransportRouteDto, VehicleDto } from '../../../../core/models/transport.model';

@Component({
  selector: 'app-create-route-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>alt_route</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Create Transport Route</h2>
          <p class="subtitle">Define origin, destination, assigned bus, departure schedules, and monthly fees</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="route-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Route Code</mat-label>
              <input matInput formControlName="routeCode" placeholder="e.g. RT-03" />
              <mat-error *ngIf="form.get('routeCode')?.hasError('required')">Route code is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-2">
              <mat-label>Route Name</mat-label>
              <input matInput formControlName="routeName" placeholder="e.g. East Delhi - Anand Vihar Express" />
              <mat-error *ngIf="form.get('routeName')?.hasError('required')">Route name is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Assigned Vehicle</mat-label>
              <mat-select formControlName="vehicleId">
                <mat-option [value]="null">None (Assign Later)</mat-option>
                <mat-option *ngFor="let v of data.vehicles" [value]="v.id">
                  {{ v.registrationNumber }} - {{ v.model }} (Capacity: {{ v.capacity }})
                </mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Monthly Transport Fee (₹)</mat-label>
              <input matInput type="number" formControlName="monthlyFee" min="0" />
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Starting Point / Origin</mat-label>
              <input matInput formControlName="startPoint" placeholder="e.g. Anand Vihar ISBT" />
              <mat-error *ngIf="form.get('startPoint')?.hasError('required')">Start point is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Destination (Campus Gate)</mat-label>
              <input matInput formControlName="destination" placeholder="e.g. Delhi Public School Main Gate" />
              <mat-error *ngIf="form.get('destination')?.hasError('required')">Destination is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Morning Departure Time</mat-label>
              <input matInput formControlName="morningDepartureTime" placeholder="e.g. 06:45 AM" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Evening Departure Time</mat-label>
              <input matInput formControlName="eveningDepartureTime" placeholder="e.g. 02:30 PM" />
            </mat-form-field>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Create Route</span>
          <span *ngIf="submitting">Saving...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 0;
      min-width: 600px;
      max-width: 720px;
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
        background: #ede9fe;
        color: #7c3aed;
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

    .route-form {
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
export class CreateRouteDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<CreateRouteDialogComponent>);
  data: { vehicles: VehicleDto[] } = inject(MAT_DIALOG_DATA);

  private fb = inject(FormBuilder);
  private transportService = inject(TransportService);
  private notification = inject(NotificationService);

  submitting = false;
  form!: FormGroup;

  ngOnInit(): void {
    const defaultVehicle = this.data.vehicles[0]?.id || null;
    this.form = this.fb.group({
      routeCode: ['', Validators.required],
      routeName: ['', Validators.required],
      vehicleId: [defaultVehicle],
      startPoint: ['', Validators.required],
      destination: ['Delhi Public School Main Gate', Validators.required],
      morningDepartureTime: ['06:45 AM'],
      eveningDepartureTime: ['02:30 PM'],
      monthlyFee: [2500, [Validators.min(0)]]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const dto: CreateTransportRouteDto = this.form.value;

    this.transportService.createRoute(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Transport route created successfully');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to create route');
      }
    });
  }
}
