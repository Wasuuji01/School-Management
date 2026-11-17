import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { FinanceService } from '../../../../core/services/finance.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { StudentFeeAllocationDto, PaymentMode, FeeReceiptDto } from '../../../../core/models/finance.model';
import { StudentDto } from '../../../../core/models/student.model';
import { FeeReceiptDialogComponent } from '../fee-receipt-dialog/fee-receipt-dialog.component';

interface AllocationPayItem {
  allocation: StudentFeeAllocationDto;
  selected: boolean;
  payAmount: number;
}

@Component({
  selector: 'app-collect-fee-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>add_card</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Collect Student Fee</h2>
          <p class="subtitle">{{ student.fullName }} ({{ student.admissionNumber }}) - {{ student.className }} {{ student.sectionName }}</p>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="dialog-content">
        <!-- DUES SELECTION TABLE -->
        <div class="section-title">
          <span>Outstanding Fee Particulars</span>
          <button mat-button color="primary" (click)="selectAll(true)">Select All</button>
        </div>

        <div class="empty-dues" *ngIf="items().length === 0">
          <mat-icon>check_circle</mat-icon>
          <p>No outstanding fee dues found for this student.</p>
        </div>

        <table class="dues-table" *ngIf="items().length > 0">
          <thead>
            <tr>
              <th width="40">Pay</th>
              <th>Particulars</th>
              <th>Due Date</th>
              <th class="text-right">Balance (₹)</th>
              <th class="text-right" width="130">Paying (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of items()">
              <td>
                <mat-checkbox [(ngModel)]="item.selected" color="primary"></mat-checkbox>
              </td>
              <td>
                <div class="head-info">
                  <span class="head-name">{{ item.allocation.feeHeadName }}</span>
                  <span class="head-sub">{{ item.allocation.feePeriod }} • {{ item.allocation.status }}</span>
                </div>
              </td>
              <td>
                <span class="due-date">{{ item.allocation.dueDate }}</span>
              </td>
              <td class="text-right">
                <span class="balance-val">₹{{ item.allocation.remainingAmount | number:'1.2-2' }}</span>
              </td>
              <td class="text-right">
                <input
                  type="number"
                  class="amount-input"
                  [disabled]="!item.selected"
                  [(ngModel)]="item.payAmount"
                  [max]="item.allocation.remainingAmount"
                  min="1"
                />
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="text-right total-lbl">Total Payable:</td>
              <td class="text-right total-val">₹{{ totalSelectedAmount() | number:'1.2-2' }}</td>
            </tr>
          </tfoot>
        </table>

        <!-- PAYMENT METHOD DETAILS -->
        <form [formGroup]="paymentForm" class="payment-form" *ngIf="items().length > 0">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Payment Mode</mat-label>
              <mat-select formControlName="paymentMode" required>
                <mat-option *ngFor="let mode of paymentModes" [value]="mode">{{ mode }}</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Payment Date</mat-label>
              <input matInput [matDatepicker]="payDatePicker" formControlName="paymentDate" required />
              <mat-datepicker-toggle matIconSuffix [for]="payDatePicker"></mat-datepicker-toggle>
              <mat-datepicker #payDatePicker></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Transaction Ref / UTR / Cheque No</mat-label>
              <input matInput formControlName="transactionReference" placeholder="e.g. UPI-98765432" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Remarks / Notes</mat-label>
              <input matInput formControlName="remarks" placeholder="e.g. Paid in full for Q1" />
            </mat-form-field>
          </div>
        </form>
      </div>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button mat-dialog-close>Cancel</button>
        <button
          mat-flat-button
          color="primary"
          (click)="submitPayment()"
          [disabled]="totalSelectedAmount() <= 0 || isSubmitting()"
        >
          <mat-icon>{{ isSubmitting() ? 'hourglass_top' : 'receipt_long' }}</mat-icon>
          <span>{{ isSubmitting() ? 'Processing...' : 'Collect ₹' + (totalSelectedAmount() | number:'1.2-2') }}</span>
        </button>
      </mat-dialog-actions>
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
      border-bottom: 1px solid #e2e8f0;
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
      margin: 2px 0 0 0;
      font-size: 0.8125rem;
      color: #64748b;
    }
    .close-button {
      color: #94a3b8;
    }
    .dialog-content {
      padding: 16px 20px;
      max-height: 70vh;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .section-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.875rem;
      font-weight: 700;
      color: #334155;
    }
    .empty-dues {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 32px;
      color: #16a34a;
    }
    .empty-dues mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
    }
    .dues-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8125rem;
    }
    .dues-table th {
      background: #f8fafc;
      padding: 8px 12px;
      font-weight: 600;
      color: #475569;
      border-bottom: 1px solid #e2e8f0;
      text-align: left;
    }
    .dues-table td {
      padding: 10px 12px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    .head-info {
      display: flex;
      flex-direction: column;
    }
    .head-name {
      font-weight: 600;
      color: #0f172a;
    }
    .head-sub {
      font-size: 0.75rem;
      color: #64748b;
    }
    .due-date {
      color: #64748b;
    }
    .balance-val {
      font-weight: 600;
      color: #dc2626;
    }
    .amount-input {
      width: 100%;
      padding: 6px 8px;
      font-size: 0.8125rem;
      font-weight: 600;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      text-align: right;
    }
    .text-right {
      text-align: right;
    }
    .total-lbl {
      font-weight: 700;
      color: #0f172a;
      padding: 12px;
    }
    .total-val {
      font-size: 1rem;
      font-weight: 800;
      color: #16a34a;
      padding: 12px;
    }
    .payment-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #f8fafc;
      padding: 14px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
    }
    .form-row {
      display: flex;
      gap: 12px;
    }
    .flex-1 {
      flex: 1;
    }
    .dialog-actions {
      padding: 12px 20px;
      border-top: 1px solid #e2e8f0;
    }
  `]
})
export class CollectFeeDialogComponent implements OnInit {
  student = inject<StudentDto>(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<CollectFeeDialogComponent>);
  private financeService = inject(FinanceService);
  private notify = inject(NotificationService);
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);

  isSubmitting = signal(false);
  items = signal<AllocationPayItem[]>([]);
  paymentModes = Object.values(PaymentMode);

  paymentForm: FormGroup = this.fb.group({
    paymentMode: [PaymentMode.CASH, [Validators.required]],
    paymentDate: [new Date(), [Validators.required]],
    transactionReference: [''],
    remarks: ['']
  });

  ngOnInit(): void {
    this.loadStudentDues();
  }

  private loadStudentDues(): void {
    this.financeService.getStudentDues(this.student.id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const unpaid = res.data.filter(a => a.status !== 'PAID');
          const mapped: AllocationPayItem[] = unpaid.map(a => ({
            allocation: a,
            selected: true,
            payAmount: a.remainingAmount
          }));
          this.items.set(mapped);
        }
      }
    });
  }

  selectAll(select: boolean): void {
    const updated = this.items().map(i => ({ ...i, selected: select }));
    this.items.set(updated);
  }

  totalSelectedAmount(): number {
    return this.items()
      .filter(i => i.selected && i.payAmount > 0)
      .reduce((sum, i) => sum + Number(i.payAmount), 0);
  }

  submitPayment(): void {
    const selected = this.items().filter(i => i.selected && i.payAmount > 0);
    if (selected.length === 0 || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    const formVal = this.paymentForm.value;

    const formattedDate = formVal.paymentDate instanceof Date
      ? formVal.paymentDate.toISOString().split('T')[0]
      : formVal.paymentDate;

    const payload = {
      studentId: this.student.id,
      totalAmount: this.totalSelectedAmount(),
      paymentMode: formVal.paymentMode,
      paymentDate: formattedDate,
      transactionReference: formVal.transactionReference || undefined,
      remarks: formVal.remarks || undefined,
      items: selected.map(s => ({
        allocationId: s.allocation.id,
        amountPaid: Number(s.payAmount)
      }))
    };

    this.financeService.collectPayment(payload).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res.success) {
          this.notify.success(`Fee collected: Receipt ${res.data.receiptNumber}`);
          this.dialogRef.close(true);

          // Open Receipt Dialog
          this.dialog.open(FeeReceiptDialogComponent, {
            width: '740px',
            data: res.data
          });
        } else {
          this.notify.error(res.message || 'Payment collection failed');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notify.error(err.error?.message || 'Payment collection failed');
      }
    });
  }
}
