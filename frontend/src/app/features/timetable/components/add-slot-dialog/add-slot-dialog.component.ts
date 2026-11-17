import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

import { TimetableService } from '../../../../core/services/timetable.service';
import { AcademicService } from '../../../../core/services/academic.service';
import { StaffService } from '../../../../core/services/staff.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { SlotType, DayOfWeek } from '../../../../core/models/timetable.model';
import { SchoolClass, Section, Subject, Room, AcademicYear } from '../../../../core/models/academic.model';
import { StaffDto, Department } from '../../../../core/models/staff.model';

@Component({
  selector: 'app-add-slot-dialog',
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
          <mat-icon>calendar_today</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Schedule Timetable Period Slot</h2>
          <p class="subtitle">Assign a subject, teacher, and classroom with automatic conflict checks</p>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="slotForm" (ngSubmit)="onSubmit()">
        <mat-dialog-content class="dialog-content">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Academic Year</mat-label>
              <mat-select formControlName="academicYearId" required>
                <mat-option *ngFor="let y of academicYears()" [value]="y.id">
                  {{ y.name }} {{ y.isCurrent ? '(Current)' : '' }}
                </mat-option>
              </mat-select>
              <mat-error *ngIf="slotForm.get('academicYearId')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Slot Type</mat-label>
              <mat-select formControlName="slotType" required>
                <mat-option *ngFor="let st of slotTypes" [value]="st">{{ st }}</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Class</mat-label>
              <mat-select formControlName="classId" (selectionChange)="onClassSelected($event.value)" required>
                <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
              </mat-select>
              <mat-error *ngIf="slotForm.get('classId')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Section</mat-label>
              <mat-select formControlName="sectionId" required>
                <mat-option *ngFor="let s of sections()" [value]="s.id">{{ s.name }}</mat-option>
              </mat-select>
              <mat-error *ngIf="slotForm.get('sectionId')?.hasError('required')">Required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Day of Week</mat-label>
              <mat-select formControlName="dayOfWeek" required>
                <mat-option *ngFor="let d of days" [value]="d">{{ d }}</mat-option>
              </mat-select>
              <mat-error *ngIf="slotForm.get('dayOfWeek')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Period Number</mat-label>
              <mat-select formControlName="periodNumber" (selectionChange)="onPeriodSelected($event.value)" required>
                <mat-option *ngFor="let p of [1,2,3,4,5,6,7,8]" [value]="p">Period {{ p }}</mat-option>
              </mat-select>
              <mat-error *ngIf="slotForm.get('periodNumber')?.hasError('required')">Required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Start Time (HH:MM:SS)</mat-label>
              <input matInput formControlName="startTime" placeholder="08:30:00" required />
              <mat-error *ngIf="slotForm.get('startTime')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>End Time (HH:MM:SS)</mat-label>
              <input matInput formControlName="endTime" placeholder="09:15:00" required />
              <mat-error *ngIf="slotForm.get('endTime')?.hasError('required')">Required</mat-error>
            </mat-form-field>
          </div>

          <div class="section-divider">
            <span>Subject & Resource Allocation</span>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Subject</mat-label>
            <mat-select formControlName="subjectId">
              <mat-option [value]="null">None / Recess</mat-option>
              <mat-option *ngFor="let sub of subjects()" [value]="sub.id">{{ sub.name }} ({{ sub.code }})</mat-option>
            </mat-select>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Teacher</mat-label>
              <mat-select formControlName="teacherId">
                <mat-option [value]="null">No Teacher / Study Period</mat-option>
                <mat-option *ngFor="let t of teachers()" [value]="t.id">
                  {{ t.fullName }} ({{ t.employeeCode }})
                </mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Classroom / Room</mat-label>
              <mat-select formControlName="roomId">
                <mat-option [value]="null">No Room Assigned</mat-option>
                <mat-option *ngFor="let r of rooms()" [value]="r.id">{{ r.roomNumber }} ({{ r.roomType }})</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-button type="button" mat-dialog-close>Cancel</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="slotForm.invalid || isSubmitting()">
            <mat-icon>{{ isSubmitting() ? 'hourglass_top' : 'check' }}</mat-icon>
            <span>{{ isSubmitting() ? 'Allocating...' : 'Schedule Slot' }}</span>
          </button>
        </mat-dialog-actions>
      </form>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 600px;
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
      margin: 0;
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
    .section-divider {
      position: relative;
      text-align: center;
      margin: 6px 0;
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
      padding: 0 10px;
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
export class AddSlotDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddSlotDialogComponent>);
  private timetableService = inject(TimetableService);
  private academicService = inject(AcademicService);
  private staffService = inject(StaffService);
  private notify = inject(NotificationService);
  private data = inject<{ sectionId?: number; classId?: number }>(MAT_DIALOG_DATA, { optional: true });

  isSubmitting = signal(false);
  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);
  subjects = signal<Subject[]>([]);
  teachers = signal<StaffDto[]>([]);
  rooms = signal<Room[]>([]);
  academicYears = signal<AcademicYear[]>([]);

  days = [
    DayOfWeek.MONDAY,
    DayOfWeek.TUESDAY,
    DayOfWeek.WEDNESDAY,
    DayOfWeek.THURSDAY,
    DayOfWeek.FRIDAY,
    DayOfWeek.SATURDAY
  ];

  slotTypes = Object.values(SlotType);

  slotForm: FormGroup = this.fb.group({
    academicYearId: [null, [Validators.required]],
    classId: [this.data?.classId || null, [Validators.required]],
    sectionId: [this.data?.sectionId || null, [Validators.required]],
    dayOfWeek: [DayOfWeek.MONDAY, [Validators.required]],
    periodNumber: [1, [Validators.required]],
    startTime: ['08:30:00', [Validators.required]],
    endTime: ['09:15:00', [Validators.required]],
    subjectId: [null],
    teacherId: [null],
    roomId: [null],
    slotType: [SlotType.LECTURE, [Validators.required]]
  });

  private defaultTimings: Record<number, { start: string; end: string }> = {
    1: { start: '08:30:00', end: '09:15:00' },
    2: { start: '09:15:00', end: '10:00:00' },
    3: { start: '10:00:00', end: '10:45:00' },
    4: { start: '10:45:00', end: '11:15:00' },
    5: { start: '11:15:00', end: '12:00:00' },
    6: { start: '12:00:00', end: '12:45:00' },
    7: { start: '12:45:00', end: '13:30:00' },
    8: { start: '13:30:00', end: '14:15:00' }
  };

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
            this.slotForm.patchValue({ academicYearId: current.id });
          }
        }
      }
    });

    this.academicService.getClasses().subscribe({
      next: (res) => {
        if (res.success) {
          this.classes.set(res.data);
          if (this.data?.classId) {
            this.onClassSelected(this.data.classId);
          }
        }
      }
    });

    this.academicService.getSubjects().subscribe({
      next: (res) => {
        if (res.success) {
          this.subjects.set(res.data);
        }
      }
    });

    this.staffService.searchStaff({ department: Department.ACADEMICS, size: 100 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.teachers.set(res.data.content);
        }
      }
    });

    this.academicService.getRooms().subscribe({
      next: (res) => {
        if (res.success) {
          this.rooms.set(res.data);
        }
      }
    });
  }

  onClassSelected(classId: number): void {
    if (!classId) {
      this.sections.set([]);
      return;
    }
    this.academicService.getSections(classId).subscribe({
      next: (res) => {
        if (res.success) {
          this.sections.set(res.data);
          if (this.data?.sectionId) {
            this.slotForm.patchValue({ sectionId: this.data.sectionId });
          } else if (res.data.length > 0) {
            this.slotForm.patchValue({ sectionId: res.data[0].id });
          }
        }
      }
    });
  }

  onPeriodSelected(period: number): void {
    const timing = this.defaultTimings[period];
    if (timing) {
      this.slotForm.patchValue({
        startTime: timing.start,
        endTime: timing.end,
        slotType: period === 4 ? SlotType.BREAK : SlotType.LECTURE
      });
    }
  }

  onSubmit(): void {
    if (this.slotForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.timetableService.createSlot(this.slotForm.value).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res.success) {
          this.notify.success('Timetable slot scheduled successfully');
          this.dialogRef.close(true);
        } else {
          this.notify.error(res.message || 'Failed to schedule slot');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notify.error(err.error?.message || 'Schedule conflict: Teacher, Room or Class double-booked');
      }
    });
  }
}
