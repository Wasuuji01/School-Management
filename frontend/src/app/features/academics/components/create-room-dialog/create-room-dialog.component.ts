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
  selector: 'app-create-room-dialog',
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
        <mat-icon class="header-icon">meeting_room</mat-icon>
        <div>
          <h2 mat-dialog-title>Add Campus Facility / Room</h2>
          <p class="subtitle">Register classrooms, science labs, libraries, and halls</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="room-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Room Number / Label</mat-label>
              <input matInput formControlName="roomNumber" placeholder="e.g. Room 204, Bio Lab" />
              <mat-error *ngIf="form.get('roomNumber')?.hasError('required')">Room identifier is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Facility Type</mat-label>
              <mat-select formControlName="roomType">
                <mat-option value="CLASSROOM">Classroom</mat-option>
                <mat-option value="LABORATORY">Laboratory</mat-option>
                <mat-option value="LIBRARY">Library</mat-option>
                <mat-option value="AUDITORIUM">Auditorium / Hall</mat-option>
                <mat-option value="STAFF_ROOM">Staff Room</mat-option>
                <mat-option value="ACTIVITY_ROOM">Activity Room</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Building Block</mat-label>
              <input matInput formControlName="buildingBlock" placeholder="e.g. Primary Wing, Main Block" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Floor</mat-label>
              <input matInput type="number" formControlName="floor" min="0" max="10" />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Seating / Student Capacity</mat-label>
            <input matInput type="number" formControlName="capacity" min="5" max="500" />
            <mat-error *ngIf="form.get('capacity')?.hasError('required')">Capacity is required</mat-error>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">check</mat-icon>
          <span>{{ submitting ? 'Adding...' : 'Add Room' }}</span>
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
    .room-form { display: flex; flex-direction: column; gap: var(--spacing-2); padding-top: var(--spacing-2); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3); }
  `]
})
export class CreateRoomDialogComponent {
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<CreateRoomDialogComponent>);

  submitting = false;

  form: FormGroup = this.fb.group({
    roomNumber: ['', [Validators.required]],
    roomType: ['CLASSROOM', [Validators.required]],
    buildingBlock: ['Main Block'],
    floor: [1],
    capacity: [40, [Validators.required, Validators.min(5)]]
  });

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const val = this.form.value;

    this.academicService.createRoom({
      roomNumber: val.roomNumber.trim(),
      roomType: val.roomType,
      buildingBlock: val.buildingBlock?.trim(),
      floor: val.floor,
      capacity: val.capacity
    }).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`Room '${val.roomNumber}' created successfully.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to create room.');
      }
    });
  }
}
