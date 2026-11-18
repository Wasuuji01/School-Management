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

import { LibraryService } from '../../../../core/services/library.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { BookCopyDto, BookDto, BorrowerType, IssueBookDto } from '../../../../core/models/library.model';

@Component({
  selector: 'app-issue-book-dialog',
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
          <mat-icon>outbox</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Issue Book to Borrower</h2>
          <p class="subtitle">{{ data.book?.title || 'Circulation Desk' }} • {{ data.book?.author }}</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="issue-form">
          <!-- Copy Selection -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Select Available Copy (Accession Barcode)</mat-label>
            <mat-select formControlName="bookCopyId">
              <mat-option *ngFor="let copy of data.availableCopies" [value]="copy.id">
                {{ copy.accessionNumber }} (Condition: {{ copy.condition }})
              </mat-option>
            </mat-select>
            <mat-error *ngIf="form.get('bookCopyId')?.hasError('required')">Copy selection is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Borrower Type</mat-label>
              <mat-select formControlName="borrowerType">
                <mat-option value="STUDENT">Student</mat-option>
                <mat-option value="STAFF">Staff / Faculty</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-2" *ngIf="form.get('borrowerType')?.value === 'STUDENT'">
              <mat-label>Select Student</mat-label>
              <mat-select formControlName="studentId">
                <mat-option *ngFor="let s of data.students" [value]="s.id">
                  {{ s.name || s.firstName + ' ' + (s.lastName || '') }} ({{ s.admissionNumber }})
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('studentId')?.hasError('required')">Student is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Issue Date</mat-label>
              <input matInput [matDatepicker]="pickerIssue" formControlName="issueDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerIssue"></mat-datepicker-toggle>
              <mat-datepicker #pickerIssue></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Due Date (14 Days Standard)</mat-label>
              <input matInput [matDatepicker]="pickerDue" formControlName="dueDate" />
              <mat-datepicker-toggle matIconSuffix [for]="pickerDue"></mat-datepicker-toggle>
              <mat-datepicker #pickerDue></mat-datepicker>
              <mat-error *ngIf="form.get('dueDate')?.hasError('required')">Due date is required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Remarks / Circulation Notes</mat-label>
            <input matInput formControlName="remarks" placeholder="e.g. Issued for board exam preparation" />
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Confirm Book Issue</span>
          <span *ngIf="submitting">Processing...</span>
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

    .issue-form {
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
export class IssueBookDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<IssueBookDialogComponent>);
  data: {
    book?: BookDto;
    copy?: BookCopyDto;
    availableCopies: BookCopyDto[];
    students: any[];
  } = inject(MAT_DIALOG_DATA);

  private fb = inject(FormBuilder);
  private libraryService = inject(LibraryService);
  private notification = inject(NotificationService);

  submitting = false;
  form!: FormGroup;

  ngOnInit(): void {
    const defaultCopyId = this.data.copy ? this.data.copy.id : (this.data.availableCopies[0]?.id || null);
    const defaultStudentId = this.data.students[0]?.id || null;

    const today = new Date();
    const defaultDue = new Date();
    defaultDue.setDate(today.getDate() + 14);

    this.form = this.fb.group({
      bookCopyId: [defaultCopyId, Validators.required],
      borrowerType: ['STUDENT' as BorrowerType, Validators.required],
      studentId: [defaultStudentId, Validators.required],
      issueDate: [today, Validators.required],
      dueDate: [defaultDue, Validators.required],
      remarks: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const val = this.form.value;

    const dto: IssueBookDto = {
      bookCopyId: val.bookCopyId,
      borrowerType: val.borrowerType,
      studentId: val.studentId,
      issueDate: val.issueDate instanceof Date ? val.issueDate.toISOString().split('T')[0] : val.issueDate,
      dueDate: val.dueDate instanceof Date ? val.dueDate.toISOString().split('T')[0] : val.dueDate,
      remarks: val.remarks
    };

    this.libraryService.issueBook(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Book issued successfully');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to issue book');
      }
    });
  }
}
