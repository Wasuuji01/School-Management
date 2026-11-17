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
import { MatIconModule } from '@angular/material/icon';

import { HomeworkService } from '../../../../core/services/homework.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CreateHomeworkDto } from '../../../../core/models/homework.model';
import { SchoolClass, Section, Subject } from '../../../../core/models/academic.model';

@Component({
  selector: 'app-create-homework-dialog',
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
          <mat-icon>post_add</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Create Homework Assignment</h2>
          <p class="subtitle">Assign curriculum coursework, problems, or practical tasks to students</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="hw-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Subject</mat-label>
              <mat-select formControlName="subjectId">
                <mat-option *ngFor="let s of data.subjects" [value]="s.id">
                  {{ s.name }} ({{ s.code }})
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('subjectId')?.hasError('required')">Subject is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Section (Optional)</mat-label>
              <mat-select formControlName="sectionId">
                <mat-option [value]="null">All Sections</mat-option>
                <mat-option *ngFor="let sec of data.sections" [value]="sec.id">
                  Section {{ sec.name }}
                </mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Assignment Title</mat-label>
            <input matInput formControlName="title" placeholder="e.g. Chapter 4 Quadratic Equations Exercises" />
            <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Instructions & Description</mat-label>
            <textarea matInput formControlName="description" rows="4" placeholder="Detail the questions, exercises, or guidelines for completion..."></textarea>
            <mat-error *ngIf="form.get('description')?.hasError('required')">Description is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Assigned Date</mat-label>
              <input matInput [matDatepicker]="pickerAssigned" formControlName="assignedDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerAssigned"></mat-datepicker-toggle>
              <mat-datepicker #pickerAssigned></mat-datepicker>
              <mat-error *ngIf="form.get('assignedDate')?.hasError('required')">Assigned date is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Due Date</mat-label>
              <input matInput [matDatepicker]="pickerDue" formControlName="dueDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerDue"></mat-datepicker-toggle>
              <mat-datepicker #pickerDue></mat-datepicker>
              <mat-error *ngIf="form.get('dueDate')?.hasError('required')">Due date is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Maximum Marks</mat-label>
              <input matInput type="number" formControlName="maxMarks" min="0" placeholder="e.g. 20" />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Attachment / Reference Link (Optional)</mat-label>
            <input matInput formControlName="attachmentUrl" placeholder="https://storage.school.edu/files/assignment.pdf" />
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button mat-dialog-close [disabled]="loading">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || loading" (click)="onSubmit()">
          <span *ngIf="!loading">Create Assignment</span>
          <span *ngIf="loading">Creating...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 8px 16px;
      max-width: 620px;
    }
    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
      .header-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background: rgba(30, 58, 138, 0.1);
        color: #1e3a8a;
        display: flex;
        align-items: center;
        justify-content: center;
        mat-icon { font-size: 24px; width: 24px; height: 24px; }
      }
      .header-text {
        h2 { margin: 0; font-size: 1.25rem; font-weight: 700; color: #1e293b; }
        .subtitle { margin: 2px 0 0 0; font-size: 0.85rem; color: #64748b; }
      }
    }
    .hw-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .form-row {
      display: flex;
      gap: 12px;
      .flex-1 { flex: 1; }
    }
    .full-width {
      width: 100%;
    }
    .dialog-actions {
      padding-top: 16px;
      gap: 8px;
    }
  `]
})
export class CreateHomeworkDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateHomeworkDialogComponent>);
  private homeworkService = inject(HomeworkService);
  private notification = inject(NotificationService);

  public data: {
    classId: number;
    sections: Section[];
    subjects: Subject[];
  } = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  loading = false;

  ngOnInit(): void {
    this.form = this.fb.group({
      subjectId: ['', Validators.required],
      sectionId: [null],
      title: ['', Validators.required],
      description: ['', Validators.required],
      assignedDate: [new Date(), Validators.required],
      dueDate: [new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), Validators.required],
      maxMarks: [20],
      attachmentUrl: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    const formVal = this.form.value;

    const dto: CreateHomeworkDto = {
      classId: this.data.classId,
      sectionId: formVal.sectionId,
      subjectId: formVal.subjectId,
      title: formVal.title,
      description: formVal.description,
      assignedDate: formVal.assignedDate instanceof Date ? formVal.assignedDate.toISOString().split('T')[0] : formVal.assignedDate,
      dueDate: formVal.dueDate instanceof Date ? formVal.dueDate.toISOString().split('T')[0] : formVal.dueDate,
      maxMarks: formVal.maxMarks,
      attachmentUrl: formVal.attachmentUrl
    };

    this.homeworkService.createHomework(dto).subscribe({
      next: (created) => {
        this.notification.success('Homework assignment created successfully');
        this.dialogRef.close(created);
      },
      error: (err) => {
        this.loading = false;
        this.notification.error(err.error?.message || 'Failed to create homework assignment');
      }
    });
  }
}
