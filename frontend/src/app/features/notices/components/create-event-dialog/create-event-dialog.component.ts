import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';

import { CommunicationService } from '../../../../core/services/communication.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CreateAcademicEventDto, EventType } from '../../../../core/models/communication.model';
import { AcademicYear } from '../../../../core/models/academic.model';

@Component({
  selector: 'app-create-event-dialog',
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
    MatCheckboxModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>event</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Add Academic Event / Holiday</h2>
          <p class="subtitle">Schedule events on the institutional academic calendar</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="event-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Event Title</mat-label>
            <input matInput formControlName="title" placeholder="e.g. Annual Sports Meet 2024 / Gandhi Jayanti" />
            <mat-error *ngIf="form.get('title')?.hasError('required')">Event title is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Event Type</mat-label>
              <mat-select formControlName="eventType">
                <mat-option value="HOLIDAY">Holiday</mat-option>
                <mat-option value="EXAMINATION">Examination</mat-option>
                <mat-option value="SPORTS">Sports Event</mat-option>
                <mat-option value="CULTURAL">Cultural Function</mat-option>
                <mat-option value="MEETING">PTM / Staff Meeting</mat-option>
                <mat-option value="TRAINING">Teacher Training</mat-option>
                <mat-option value="EVENT">General Event</mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('eventType')?.hasError('required')">Event type is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Academic Year</mat-label>
              <mat-select formControlName="academicYearId">
                <mat-option *ngFor="let y of data.academicYears" [value]="y.id">
                  {{ y.name }} {{ y.isCurrent ? '(Current)' : '' }}
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('academicYearId')?.hasError('required')">Academic year is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Start Date</mat-label>
              <input matInput [matDatepicker]="pickerStart" formControlName="startDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerStart"></mat-datepicker-toggle>
              <mat-datepicker #pickerStart></mat-datepicker>
              <mat-error *ngIf="form.get('startDate')?.hasError('required')">Start date is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>End Date</mat-label>
              <input matInput [matDatepicker]="pickerEnd" formControlName="endDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerEnd"></mat-datepicker-toggle>
              <mat-datepicker #pickerEnd></mat-datepicker>
              <mat-error *ngIf="form.get('endDate')?.hasError('required')">End date is required</mat-error>
            </mat-form-field>
          </div>

          <div class="checkbox-row">
            <mat-checkbox formControlName="holiday" color="primary">
              <strong>Mark as School Holiday</strong> (School closed for students & staff)
            </mat-checkbox>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Event Description & Notes (Optional)</mat-label>
            <textarea matInput formControlName="description" rows="3" placeholder="Provide schedule details, venue, or participation requirements..."></textarea>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Schedule Event</span>
          <span *ngIf="submitting">Saving...</span>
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

    .event-form {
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

    .checkbox-row {
      padding: 4px 0 12px;
    }

    .dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      gap: 12px;
    }
  `]
})
export class CreateEventDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<CreateEventDialogComponent>);
  data: { academicYears: AcademicYear[]; defaultYearId?: number } = inject(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private commService = inject(CommunicationService);
  private notification = inject(NotificationService);

  submitting = false;
  form!: FormGroup;

  ngOnInit(): void {
    const defaultYear = this.data.defaultYearId ||
      this.data.academicYears.find(y => y.isCurrent)?.id ||
      this.data.academicYears[0]?.id;

    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(255)]],
      description: [''],
      eventType: ['EVENT' as EventType, Validators.required],
      academicYearId: [defaultYear, Validators.required],
      startDate: [new Date(), Validators.required],
      endDate: [new Date(), Validators.required],
      holiday: [false]
    });

    // Auto-check holiday if eventType is HOLIDAY
    this.form.get('eventType')?.valueChanges.subscribe((type: EventType) => {
      if (type === 'HOLIDAY') {
        this.form.patchValue({ holiday: true });
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const val = this.form.value;

    const startDateStr = this.formatDate(val.startDate);
    const endDateStr = this.formatDate(val.endDate);

    const dto: CreateAcademicEventDto = {
      academicYearId: val.academicYearId,
      title: val.title,
      description: val.description || undefined,
      eventType: val.eventType,
      startDate: startDateStr,
      endDate: endDateStr,
      holiday: val.holiday
    };

    this.commService.createEvent(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Academic event scheduled successfully');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to schedule event');
      }
    });
  }

  private formatDate(date: Date): string {
    const d = new Date(date);
    const month = '' + (d.getMonth() + 1);
    const day = '' + d.getDate();
    const year = d.getFullYear();
    return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
  }
}
