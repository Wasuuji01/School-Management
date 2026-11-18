import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';

import { LibraryService } from '../../../../core/services/library.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { BookCondition, BookLoanDto, ReturnBookDto } from '../../../../core/models/library.model';

@Component({
  selector: 'app-return-book-dialog',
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
          <mat-icon>assignment_return</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Process Book Return</h2>
          <p class="subtitle">{{ data.loan.bookTitle }} (Barcode: {{ data.loan.accessionNumber }})</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <!-- Borrower & Loan Summary Card -->
        <div class="loan-summary-card" [class.is-overdue]="daysOverdue > 0">
          <div class="summary-row">
            <div>
              <span class="label">Borrower:</span>
              <strong class="val">{{ data.loan.studentName || data.loan.staffName }}</strong>
              <span *ngIf="data.loan.admissionNumber" class="subval">({{ data.loan.admissionNumber }})</span>
            </div>
            <div>
              <span class="label">Due Date:</span>
              <strong class="val">{{ data.loan.dueDate | date:'mediumDate' }}</strong>
            </div>
          </div>

          <div *ngIf="daysOverdue > 0" class="overdue-alert">
            <mat-icon>warning</mat-icon>
            <span>
              This book is <strong>{{ daysOverdue }} days overdue</strong>. Calculated fine: <strong>₹{{ calculatedFine }}</strong> (₹5/day).
            </span>
          </div>
        </div>

        <form [formGroup]="form" class="return-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Returned Condition</mat-label>
              <mat-select formControlName="bookCondition">
                <mat-option value="GOOD">Good / Intact</mat-option>
                <mat-option value="DAMAGED">Damaged / Torn Pages</mat-option>
                <mat-option value="LOST">Lost by Borrower</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Fine Amount (₹)</mat-label>
              <input matInput type="number" formControlName="fineAmount" min="0" />
            </mat-form-field>
          </div>

          <div class="checkbox-row" *ngIf="form.get('fineAmount')?.value > 0">
            <mat-checkbox formControlName="finePaid" color="primary">
              <strong>Fine Collected & Settled</strong> (Mark fine as received)
            </mat-checkbox>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Return Observations / Notes</mat-label>
            <input matInput formControlName="remarks" placeholder="e.g. Returned on time, clean copy" />
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Confirm Return</span>
          <span *ngIf="submitting">Saving...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 0;
      min-width: 500px;
      max-width: 600px;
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
        background: #dcfce7;
        color: #15803d;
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

    .loan-summary-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 18px;

      &.is-overdue {
        border-color: #fca5a5;
        background: #fff5f5;
      }

      .summary-row {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .label {
          font-size: 0.8rem;
          color: #64748b;
          margin-right: 6px;
        }

        .val {
          color: #0f172a;
        }

        .subval {
          font-size: 0.8rem;
          color: #64748b;
          margin-left: 4px;
        }
      }

      .overdue-alert {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid #fed7d7;
        color: #dc2626;
        font-size: 0.85rem;

        mat-icon {
          font-size: 20px;
          width: 20px;
          height: 20px;
        }
      }
    }

    .return-form {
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
      padding: 4px 0 8px;
    }

    .dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      gap: 12px;
    }
  `]
})
export class ReturnBookDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<ReturnBookDialogComponent>);
  data: { loan: BookLoanDto } = inject(MAT_DIALOG_DATA);

  private fb = inject(FormBuilder);
  private libraryService = inject(LibraryService);
  private notification = inject(NotificationService);

  submitting = false;
  daysOverdue = 0;
  calculatedFine = 0;
  form!: FormGroup;

  ngOnInit(): void {
    const due = new Date(this.data.loan.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    this.daysOverdue = Math.max(0, diffDays);
    this.calculatedFine = this.daysOverdue * 5;

    this.form = this.fb.group({
      bookCondition: ['GOOD' as BookCondition, Validators.required],
      fineAmount: [this.calculatedFine, [Validators.min(0)]],
      finePaid: [this.calculatedFine === 0],
      remarks: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const val = this.form.value;

    const dto: ReturnBookDto = {
      returnDate: new Date().toISOString().split('T')[0],
      fineAmount: val.fineAmount,
      finePaid: val.finePaid,
      bookCondition: val.bookCondition,
      remarks: val.remarks
    };

    this.libraryService.returnBook(this.data.loan.id, dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Book returned successfully');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to process return');
      }
    });
  }
}
