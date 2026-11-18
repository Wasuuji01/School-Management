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
import { AllocateTransportDto, RouteStopDto, TransportRouteDto } from '../../../../core/models/transport.model';

@Component({
  selector: 'app-allocate-transport-dialog',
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
          <mat-icon>person_add</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Allocate Student Transport</h2>
          <p class="subtitle">Assign a student to a transport route and designated bus stop</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="allocation-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Select Student</mat-label>
            <mat-select formControlName="studentId">
              <mat-option *ngFor="let s of data.students" [value]="s.id">
                {{ s.name || s.firstName + ' ' + (s.lastName || '') }} (Adm: {{ s.admissionNumber }})
              </mat-option>
            </mat-select>
            <mat-error *ngIf="form.get('studentId')?.hasError('required')">Student is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Transport Route</mat-label>
              <mat-select formControlName="routeId" (selectionChange)="onRouteChange($event.value)">
                <mat-option *ngFor="let r of data.routes" [value]="r.id">
                  {{ r.routeCode }} - {{ r.routeName }} (₹{{ r.monthlyFee }}/mo)
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('routeId')?.hasError('required')">Route is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Boarding / Drop Stop</mat-label>
              <mat-select formControlName="stopId" [disabled]="stops.length === 0">
                <mat-option *ngFor="let stop of stops" [value]="stop.id">
                  {{ stop.stopName }} (Pickup: {{ stop.pickupTime || 'N/A' }})
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('stopId')?.hasError('required')">Stop is required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Emergency Contact Phone (Parent / Guardian)</mat-label>
            <input matInput formControlName="emergencyPhone" placeholder="10-digit mobile number" />
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Confirm Allocation</span>
          <span *ngIf="submitting">Allocating...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 0;
      min-width: 540px;
      max-width: 650px;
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
        background: #dbeafe;
        color: #1d4ed8;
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

    .allocation-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .full-width {
      width: 100%;
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .flex-1 {
      flex: 1;
    }

    .dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      gap: 12px;
    }
  `]
})
export class AllocateTransportDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<AllocateTransportDialogComponent>);
  data: { routes: TransportRouteDto[]; students: any[] } = inject(MAT_DIALOG_DATA);

  private fb = inject(FormBuilder);
  private transportService = inject(TransportService);
  private notification = inject(NotificationService);

  submitting = false;
  stops: RouteStopDto[] = [];
  form!: FormGroup;

  ngOnInit(): void {
    const defaultRoute = this.data.routes[0]?.id || null;
    const defaultStudent = this.data.students[0]?.id || null;

    this.form = this.fb.group({
      studentId: [defaultStudent, Validators.required],
      routeId: [defaultRoute, Validators.required],
      stopId: [null, Validators.required],
      emergencyPhone: ['']
    });

    if (defaultRoute) {
      this.loadStops(defaultRoute);
    }
  }

  onRouteChange(routeId: number): void {
    this.form.patchValue({ stopId: null });
    this.loadStops(routeId);
  }

  loadStops(routeId: number): void {
    this.transportService.getStopsForRoute(routeId).subscribe({
      next: (stops) => {
        this.stops = stops;
        if (stops.length > 0) {
          this.form.patchValue({ stopId: stops[0].id });
        }
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const val = this.form.value;

    const dto: AllocateTransportDto = {
      studentId: val.studentId,
      routeId: val.routeId,
      stopId: val.stopId,
      emergencyPhone: val.emergencyPhone
    };

    this.transportService.allocateStudent(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Student allocated to transport route');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to allocate transport');
      }
    });
  }
}
