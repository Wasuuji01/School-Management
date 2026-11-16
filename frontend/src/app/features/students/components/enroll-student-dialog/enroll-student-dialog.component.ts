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

import { StudentService } from '../../../../core/services/student.service';
import { AcademicService } from '../../../../core/services/academic.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Gender, BloodGroup, StudentCategory, RelationType } from '../../../../core/models/student.model';
import { SchoolClass, Section, AcademicYear } from '../../../../core/models/academic.model';

@Component({
  selector: 'app-enroll-student-dialog',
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
          <mat-icon>person_add</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Student Admission & Enrollment</h2>
          <p class="subtitle">Complete student onboarding, academic allocation, and guardian records</p>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="enrollForm" (ngSubmit)="onSubmit()">
        <mat-dialog-content class="dialog-content">
          <mat-tab-group animationDuration="200ms">
            <!-- TAB 1: BASIC & ACADEMIC INFO -->
            <mat-tab label="Student Profile">
              <div class="tab-content">
                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>First Name</mat-label>
                    <input matInput formControlName="firstName" placeholder="e.g. Aarav" required />
                    <mat-error *ngIf="enrollForm.get('firstName')?.hasError('required')">First name is required</mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Last Name</mat-label>
                    <input matInput formControlName="lastName" placeholder="e.g. Sharma" required />
                    <mat-error *ngIf="enrollForm.get('lastName')?.hasError('required')">Last name is required</mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Admission Number</mat-label>
                    <input matInput formControlName="admissionNumber" placeholder="Leave blank to auto-generate" />
                    <mat-hint>Auto-generated if empty</mat-hint>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Roll Number</mat-label>
                    <input matInput formControlName="rollNumber" placeholder="e.g. 101" />
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Date of Birth</mat-label>
                    <input matInput [matDatepicker]="dobPicker" formControlName="dateOfBirth" required />
                    <mat-datepicker-toggle matIconSuffix [for]="dobPicker"></mat-datepicker-toggle>
                    <mat-datepicker #dobPicker></mat-datepicker>
                    <mat-error *ngIf="enrollForm.get('dateOfBirth')?.hasError('required')">DOB is required</mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Gender</mat-label>
                    <mat-select formControlName="gender" required>
                      <mat-option *ngFor="let g of genders" [value]="g">{{ g }}</mat-option>
                    </mat-select>
                    <mat-error *ngIf="enrollForm.get('gender')?.hasError('required')">Gender is required</mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Blood Group</mat-label>
                    <mat-select formControlName="bloodGroup">
                      <mat-option *ngFor="let bg of bloodGroups" [value]="bg">{{ bg }}</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Category</mat-label>
                    <mat-select formControlName="category">
                      <mat-option *ngFor="let cat of categories" [value]="cat">{{ cat }}</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Mother Tongue</mat-label>
                    <input matInput formControlName="motherTongue" placeholder="e.g. Hindi, English" />
                  </mat-form-field>
                </div>

                <div class="section-divider">
                  <span>Class & Section Placement</span>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Academic Year</mat-label>
                    <mat-select formControlName="academicYearId" required>
                      <mat-option *ngFor="let year of academicYears()" [value]="year.id">
                        {{ year.name }} {{ year.isCurrent ? '(Current)' : '' }}
                      </mat-option>
                    </mat-select>
                    <mat-error *ngIf="enrollForm.get('academicYearId')?.hasError('required')">Academic Year is required</mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Class</mat-label>
                    <mat-select formControlName="classId" (selectionChange)="onClassSelected($event.value)" required>
                      <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
                    </mat-select>
                    <mat-error *ngIf="enrollForm.get('classId')?.hasError('required')">Class is required</mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Section</mat-label>
                    <mat-select formControlName="sectionId" required>
                      <mat-option *ngFor="let s of sections()" [value]="s.id">{{ s.name }}</mat-option>
                    </mat-select>
                    <mat-error *ngIf="enrollForm.get('sectionId')?.hasError('required')">Section is required</mat-error>
                  </mat-form-field>
                </div>
              </div>
            </mat-tab>

            <!-- TAB 2: CBSE & GOVERNMENT IDENTIFIERS -->
            <mat-tab label="CBSE / Govt IDs">
              <div class="tab-content">
                <div class="info-box">
                  <mat-icon>verified_user</mat-icon>
                  <div>
                    <div class="info-title">National Educational Register Alignment</div>
                    <div class="info-desc">Aadhaar, APAAR ID (One Nation One Student ID), and U-DISE+ PEN are required for CBSE registration and government scholarships.</div>
                  </div>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>APAAR ID (12 digits)</mat-label>
                    <input matInput formControlName="apaarId" placeholder="e.g. 123456789012" maxlength="12" />
                    <mat-hint>Automated Permanent Academic Account Registry ID</mat-hint>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>U-DISE+ PEN Number (11 digits)</mat-label>
                    <input matInput formControlName="penNumber" placeholder="e.g. 12345678901" maxlength="11" />
                    <mat-hint>Permanent Education Number</mat-hint>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Aadhaar Number (12 digits)</mat-label>
                    <input matInput formControlName="aadhaarNumber" placeholder="e.g. 987654321012" maxlength="12" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Admission Date</mat-label>
                    <input matInput [matDatepicker]="admPicker" formControlName="admissionDate" />
                    <mat-datepicker-toggle matIconSuffix [for]="admPicker"></mat-datepicker-toggle>
                    <mat-datepicker #admPicker></mat-datepicker>
                  </mat-form-field>
                </div>

                <div class="section-divider">
                  <span>Emergency & Medical</span>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Emergency Contact Name</mat-label>
                    <input matInput formControlName="emergencyContactName" placeholder="e.g. Rajesh Sharma" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Emergency Contact Phone</mat-label>
                    <input matInput formControlName="emergencyContactPhone" placeholder="e.g. +91 98765 43210" />
                  </mat-form-field>
                </div>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Medical Notes / Allergies</mat-label>
                  <textarea matInput formControlName="medicalNotes" rows="2" placeholder="Any chronic condition, asthma, dietary allergies, etc."></textarea>
                </mat-form-field>
              </div>
            </mat-tab>

            <!-- TAB 3: PRIMARY GUARDIAN -->
            <mat-tab label="Primary Guardian">
              <div class="tab-content">
                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Relation</mat-label>
                    <mat-select formControlName="parentRelation">
                      <mat-option *ngFor="let rel of relationTypes" [value]="rel">{{ rel }}</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Guardian First Name</mat-label>
                    <input matInput formControlName="parentFirstName" placeholder="e.g. Rajesh" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Guardian Last Name</mat-label>
                    <input matInput formControlName="parentLastName" placeholder="e.g. Sharma" />
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Phone Number</mat-label>
                    <input matInput formControlName="parentPhone" placeholder="e.g. 9876543210" />
                    <mat-hint>Used for parent portal login & SMS updates</mat-hint>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Email Address</mat-label>
                    <input matInput formControlName="parentEmail" placeholder="e.g. rajesh@example.com" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="flex-1">
                    <mat-label>Occupation</mat-label>
                    <input matInput formControlName="parentOccupation" placeholder="e.g. Engineer, Business" />
                  </mat-form-field>
                </div>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Residential Address</mat-label>
                  <textarea matInput formControlName="parentAddress" rows="2" placeholder="Full street address, city, state, PIN code"></textarea>
                </mat-form-field>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-button type="button" mat-dialog-close>Cancel</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="enrollForm.invalid || isSubmitting()">
            <mat-icon>{{ isSubmitting() ? 'hourglass_top' : 'check' }}</mat-icon>
            <span>{{ isSubmitting() ? 'Enrolling...' : 'Enroll Student' }}</span>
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
      background: var(--primary-50, #eff6ff);
      color: var(--primary-600, #2563eb);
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
    .full-width {
      width: 100%;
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
    .info-box {
      display: flex;
      gap: 12px;
      padding: 12px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 8px;
      color: #166534;
      margin-bottom: 4px;
    }
    .info-title {
      font-size: 0.8125rem;
      font-weight: 600;
    }
    .info-desc {
      font-size: 0.75rem;
      color: #15803d;
      margin-top: 2px;
    }
    .dialog-actions {
      padding: 12px 20px;
      border-top: 1px solid var(--border-color, #e2e8f0);
    }
  `]
})
export class EnrollStudentDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<EnrollStudentDialogComponent>);
  private studentService = inject(StudentService);
  private academicService = inject(AcademicService);
  private notify = inject(NotificationService);

  isSubmitting = signal(false);
  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);
  academicYears = signal<AcademicYear[]>([]);

  genders = Object.values(Gender);
  bloodGroups = Object.values(BloodGroup);
  categories = Object.values(StudentCategory);
  relationTypes = Object.values(RelationType);

  enrollForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    admissionNumber: [''],
    rollNumber: [''],
    dateOfBirth: [null, [Validators.required]],
    gender: [Gender.MALE, [Validators.required]],
    bloodGroup: [BloodGroup.O_POSITIVE],
    category: [StudentCategory.GENERAL],
    motherTongue: ['Hindi'],
    academicYearId: [null, [Validators.required]],
    classId: [null, [Validators.required]],
    sectionId: [null, [Validators.required]],
    apaarId: [''],
    penNumber: [''],
    aadhaarNumber: [''],
    admissionDate: [new Date()],
    emergencyContactName: [''],
    emergencyContactPhone: [''],
    medicalNotes: [''],
    parentRelation: [RelationType.FATHER],
    parentFirstName: [''],
    parentLastName: [''],
    parentPhone: [''],
    parentEmail: [''],
    parentOccupation: [''],
    parentAddress: ['']
  });

  ngOnInit(): void {
    this.loadAcademicData();
  }

  private loadAcademicData(): void {
    this.academicService.getAcademicYears().subscribe({
      next: (res) => {
        if (res.success) {
          this.academicYears.set(res.data);
          const current = res.data.find(y => y.isCurrent);
          if (current) {
            this.enrollForm.patchValue({ academicYearId: current.id });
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
  }

  onClassSelected(classId: number): void {
    this.enrollForm.patchValue({ sectionId: null });
    if (!classId) {
      this.sections.set([]);
      return;
    }
    this.academicService.getSectionsByClass(classId).subscribe({
      next: (res) => {
        if (res.success) {
          this.sections.set(res.data);
          if (res.data.length > 0) {
            this.enrollForm.patchValue({ sectionId: res.data[0].id });
          }
        }
      }
    });
  }

  onSubmit(): void {
    if (this.enrollForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    const formVal = this.enrollForm.value;

    const dob = formVal.dateOfBirth instanceof Date
      ? formVal.dateOfBirth.toISOString().split('T')[0]
      : formVal.dateOfBirth;

    const admDate = formVal.admissionDate instanceof Date
      ? formVal.admissionDate.toISOString().split('T')[0]
      : formVal.admissionDate;

    const payload = {
      ...formVal,
      dateOfBirth: dob,
      admissionDate: admDate
    };

    this.studentService.enrollStudent(payload).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res.success) {
          this.notify.success(`Student ${res.data.fullName} enrolled successfully (${res.data.admissionNumber})`);
          this.dialogRef.close(true);
        } else {
          this.notify.error(res.message || 'Enrollment failed');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notify.error(err.error?.message || 'Failed to enroll student');
      }
    });
  }
}
