import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';

import { StaffService } from '../../../../core/services/staff.service';
import { AcademicService } from '../../../../core/services/academic.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { StaffDto, Department } from '../../../../core/models/staff.model';
import { SchoolClass, Section, Subject, AcademicYear } from '../../../../core/models/academic.model';

@Component({
  selector: 'app-teacher-allocation-dialog',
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
          <mat-icon>assignment_ind</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Assign Teaching Allocation</h2>
          <p class="subtitle">Assign a faculty member as Subject Teacher or Class Teacher</p>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="allocForm" (ngSubmit)="onSubmit()">
        <mat-dialog-content class="dialog-content">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Teacher / Faculty</mat-label>
            <mat-select formControlName="teacherId" required>
              <mat-option *ngFor="let t of teachers()" [value]="t.id">
                {{ t.fullName }} ({{ t.employeeCode }}) - {{ t.designation }}
              </mat-option>
            </mat-select>
            <mat-error *ngIf="allocForm.get('teacherId')?.hasError('required')">Teacher is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Academic Year</mat-label>
            <mat-select formControlName="academicYearId" required>
              <mat-option *ngFor="let y of academicYears()" [value]="y.id">
                {{ y.name }} {{ y.isCurrent ? '(Current)' : '' }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Class</mat-label>
              <mat-select formControlName="classId" (selectionChange)="onClassSelected($event.value)" required>
                <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
              </mat-select>
              <mat-error *ngIf="allocForm.get('classId')?.hasError('required')">Class is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Section</mat-label>
              <mat-select formControlName="sectionId" required>
                <mat-option *ngFor="let s of sections()" [value]="s.id">{{ s.name }}</mat-option>
              </mat-select>
              <mat-error *ngIf="allocForm.get('sectionId')?.hasError('required')">Section is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Subject</mat-label>
              <mat-select formControlName="subjectId">
                <mat-option [value]="null">None / Homeroom only</mat-option>
                <mat-option *ngFor="let sub of subjects()" [value]="sub.id">{{ sub.name }} ({{ sub.code }})</mat-option>
              </mat-select>
              <mat-hint>Optional if assigning solely as Class Teacher</mat-hint>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Periods Per Week</mat-label>
              <input matInput type="number" formControlName="periodsPerWeek" min="1" max="40" />
            </mat-form-field>
          </div>

          <div class="checkbox-box">
            <mat-checkbox formControlName="isClassTeacher" color="primary">
              <div class="check-label">
                <strong>Designate as Class Teacher (Homeroom)</strong>
                <p>Grants primary pastoral care, morning attendance authority, and report card signing rights for this section.</p>
              </div>
            </mat-checkbox>
          </div>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-button type="button" mat-dialog-close>Cancel</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="allocForm.invalid || isSubmitting()">
            <mat-icon>{{ isSubmitting() ? 'hourglass_top' : 'check' }}</mat-icon>
            <span>{{ isSubmitting() ? 'Assigning...' : 'Assign Teacher' }}</span>
          </button>
        </mat-dialog-actions>
      </form>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 580px;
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
    .checkbox-box {
      padding: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
    }
    .check-label strong {
      display: block;
      color: #0f172a;
      font-size: 0.875rem;
    }
    .check-label p {
      margin: 2px 0 0 0;
      font-size: 0.75rem;
      color: #64748b;
    }
    .dialog-actions {
      padding: 12px 20px;
      border-top: 1px solid var(--border-color, #e2e8f0);
    }
  `]
})
export class TeacherAllocationDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<TeacherAllocationDialogComponent>);
  private staffService = inject(StaffService);
  private academicService = inject(AcademicService);
  private notify = inject(NotificationService);
  private data = inject<{ teacherId?: number }>(MAT_DIALOG_DATA, { optional: true });

  isSubmitting = signal(false);
  teachers = signal<StaffDto[]>([]);
  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);
  subjects = signal<Subject[]>([]);
  academicYears = signal<AcademicYear[]>([]);

  allocForm: FormGroup = this.fb.group({
    teacherId: [this.data?.teacherId || null, [Validators.required]],
    academicYearId: [null, [Validators.required]],
    classId: [null, [Validators.required]],
    sectionId: [null, [Validators.required]],
    subjectId: [null],
    isClassTeacher: [false],
    periodsPerWeek: [5, [Validators.min(1), Validators.max(40)]]
  });

  ngOnInit(): void {
    this.loadPrerequisites();
  }

  private loadPrerequisites(): void {
    // Load academic faculty
    this.staffService.searchStaff({ department: Department.ACADEMICS, size: 100 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.teachers.set(res.data.content);
        }
      }
    });

    this.academicService.getAcademicYears().subscribe({
      next: (res) => {
        if (res.success) {
          this.academicYears.set(res.data);
          const current = res.data.find(y => y.isCurrent);
          if (current) {
            this.allocForm.patchValue({ academicYearId: current.id });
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

    this.academicService.getSubjects().subscribe({
      next: (res) => {
        if (res.success) {
          this.subjects.set(res.data);
        }
      }
    });
  }

  onClassSelected(classId: number): void {
    this.allocForm.patchValue({ sectionId: null });
    if (!classId) {
      this.sections.set([]);
      return;
    }
    this.academicService.getSectionsByClass(classId).subscribe({
      next: (res) => {
        if (res.success) {
          this.sections.set(res.data);
          if (res.data.length > 0) {
            this.allocForm.patchValue({ sectionId: res.data[0].id });
          }
        }
      }
    });
  }

  onSubmit(): void {
    if (this.allocForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.staffService.assignTeacher(this.allocForm.value).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res.success) {
          this.notify.success('Teacher allocation assigned successfully');
          this.dialogRef.close(true);
        } else {
          this.notify.error(res.message || 'Allocation failed');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notify.error(err.error?.message || 'Failed to assign teacher allocation');
      }
    });
  }
}
