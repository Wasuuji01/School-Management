import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AcademicService } from '../../../../core/services/academic.service';
import { UserService } from '../../../../core/services/user.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { SchoolClass, Room } from '../../../../core/models/academic.model';
import { User } from '../../../../core/models/user.model';

export interface CreateSectionDialogData {
  schoolClass: SchoolClass;
}

@Component({
  selector: 'app-create-section-dialog',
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
        <mat-icon class="header-icon">group_add</mat-icon>
        <div>
          <h2 mat-dialog-title>Add Section to {{ data.schoolClass.name }}</h2>
          <p class="subtitle">Assign section name, capacity, room, and class teacher</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="section-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Section Identifier</mat-label>
              <input matInput formControlName="name" placeholder="e.g. C, D, Lotus" maxlength="10" />
              <mat-icon matPrefix>label</mat-icon>
              <mat-error *ngIf="form.get('name')?.hasError('required')">Section name is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Max Student Capacity</mat-label>
              <input matInput type="number" formControlName="maxCapacity" min="1" max="60" />
              <mat-error *ngIf="form.get('maxCapacity')?.hasError('required')">Capacity is required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Designated Classroom / Facility</mat-label>
            <mat-select formControlName="roomId">
              <mat-option [value]="null">No room assigned</mat-option>
              @for (room of availableRooms; track room.id) {
                <mat-option [value]="room.id">
                  {{ room.roomNumber }} — {{ room.buildingBlock || 'Main' }} (Cap: {{ room.capacity }})
                </mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Assigned Class Teacher</mat-label>
            <mat-select formControlName="classTeacherId">
              <mat-option [value]="null">No teacher assigned</mat-option>
              @for (teacher of availableTeachers; track teacher.id) {
                <mat-option [value]="teacher.id">
                  {{ teacher.username }} ({{ teacher.email }})
                </mat-option>
              }
            </mat-select>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">check</mat-icon>
          <span>{{ submitting ? 'Adding...' : 'Add Section' }}</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container { padding: var(--spacing-4); min-width: 460px; }
    .dialog-header {
      display: flex; align-items: center; gap: var(--spacing-3); margin-bottom: var(--spacing-3);
      .header-icon { font-size: 32px; width: 32px; height: 32px; color: var(--color-primary); }
      h2 { margin: 0; font-size: var(--font-size-lg); font-weight: 600; }
      .subtitle { margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary); }
    }
    .section-form { display: flex; flex-direction: column; gap: var(--spacing-2); padding-top: var(--spacing-2); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3); }
  `]
})
export class CreateSectionDialogComponent implements OnInit {
  readonly data: CreateSectionDialogData = inject(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);
  private userService = inject(UserService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<CreateSectionDialogComponent>);

  availableRooms: Room[] = [];
  availableTeachers: User[] = [];
  submitting = false;

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    maxCapacity: [40, [Validators.required, Validators.min(5), Validators.max(60)]],
    roomId: [null],
    classTeacherId: [null]
  });

  ngOnInit(): void {
    this.academicService.getRooms().subscribe({
      next: res => this.availableRooms = res.data || []
    });

    this.userService.getUsers({ roleCode: 'ROLE_TEACHER', size: 100 }).subscribe({
      next: res => this.availableTeachers = res.data?.content || []
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const val = this.form.value;

    this.academicService.createSection(this.data.schoolClass.id, {
      name: val.name.trim().toUpperCase(),
      maxCapacity: val.maxCapacity,
      roomId: val.roomId,
      classTeacherId: val.classTeacherId
    }).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`Section '${val.name}' added to ${this.data.schoolClass.name}.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to add section.');
      }
    });
  }
}
