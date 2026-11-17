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

import { CommunicationService } from '../../../../core/services/communication.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { CreateNoticeDto, NoticeAudience, NoticeCategory, NoticePriority } from '../../../../core/models/communication.model';
import { SchoolClass } from '../../../../core/models/academic.model';

@Component({
  selector: 'app-create-notice-dialog',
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
          <mat-icon>campaign</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Broadcast Circular / Notice</h2>
          <p class="subtitle">Publish official communications to students, staff, and parents</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="notice-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Notice Title</mat-label>
            <input matInput formControlName="title" placeholder="e.g. Schedule for CBSE Term 1 Date Sheet & Instructions" />
            <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Category</mat-label>
              <mat-select formControlName="category">
                <mat-option value="GENERAL">General Notice</mat-option>
                <mat-option value="ACADEMIC">Academic</mat-option>
                <mat-option value="EXAMINATION">Examination</mat-option>
                <mat-option value="EVENT">School Event</mat-option>
                <mat-option value="HOLIDAY">Holiday Announcement</mat-option>
                <mat-option value="ADMINISTRATIVE">Administrative</mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('category')?.hasError('required')">Category is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Target Audience</mat-label>
              <mat-select formControlName="targetAudience">
                <mat-option value="ALL">All School (Everyone)</mat-option>
                <mat-option value="STUDENTS">Students Only</mat-option>
                <mat-option value="PARENTS">Parents Only</mat-option>
                <mat-option value="TEACHERS">Teachers Only</mat-option>
                <mat-option value="STAFF">All Staff Members</mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('targetAudience')?.hasError('required')">Audience is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Priority Level</mat-label>
              <mat-select formControlName="priority">
                <mat-option value="NORMAL">Normal</mat-option>
                <mat-option value="HIGH">High Priority</mat-option>
                <mat-option value="URGENT">Urgent Broadcast</mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('priority')?.hasError('required')">Priority is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Target Class (Optional)</mat-label>
              <mat-select formControlName="classId">
                <mat-option [value]="null">All Classes</mat-option>
                <mat-option *ngFor="let c of data?.classes" [value]="c.id">
                  {{ c.name }}
                </mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Expiry Date (Optional)</mat-label>
              <input matInput [matDatepicker]="pickerExpiry" formControlName="expiresAt" placeholder="Auto-archive after" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerExpiry"></mat-datepicker-toggle>
              <mat-datepicker #pickerExpiry></mat-datepicker>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Attachment / Circular PDF URL (Optional)</mat-label>
            <input matInput formControlName="attachmentUrl" placeholder="https://..." />
            <mat-icon matSuffix>link</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Notice Content & Announcement Details</mat-label>
            <textarea matInput formControlName="content" rows="6" placeholder="Write the full circular announcement text here..."></textarea>
            <mat-error *ngIf="form.get('content')?.hasError('required')">Content is required</mat-error>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Broadcast Notice</span>
          <span *ngIf="submitting">Publishing...</span>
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
        background: #e0f2fe;
        color: #0369a1;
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

    .notice-form {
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
export class CreateNoticeDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<CreateNoticeDialogComponent>);
  data: { classes?: SchoolClass[] } = inject(MAT_DIALOG_DATA) || {};
  private fb = inject(FormBuilder);
  private commService = inject(CommunicationService);
  private notification = inject(NotificationService);

  submitting = false;
  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(255)]],
      content: ['', Validators.required],
      category: ['GENERAL' as NoticeCategory, Validators.required],
      targetAudience: ['ALL' as NoticeAudience, Validators.required],
      priority: ['NORMAL' as NoticePriority, Validators.required],
      classId: [null],
      expiresAt: [null],
      attachmentUrl: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const val = this.form.value;

    let expiresAtIso: string | undefined = undefined;
    if (val.expiresAt) {
      const expDate = new Date(val.expiresAt);
      expDate.setHours(23, 59, 59, 999);
      expiresAtIso = expDate.toISOString();
    }

    const dto: CreateNoticeDto = {
      title: val.title,
      content: val.content,
      category: val.category,
      targetAudience: val.targetAudience,
      priority: val.priority,
      classId: val.classId || undefined,
      expiresAt: expiresAtIso,
      attachmentUrl: val.attachmentUrl || undefined
    };

    this.commService.createNotice(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Notice broadcasted successfully');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to broadcast notice');
      }
    });
  }
}
