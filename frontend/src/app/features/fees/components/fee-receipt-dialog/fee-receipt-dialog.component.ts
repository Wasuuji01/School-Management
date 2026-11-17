import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

import { FeeReceiptDto } from '../../../../core/models/finance.model';
import { DateFormatPipe } from '../../../../shared/pipes/date-format.pipe';

@Component({
  selector: 'app-fee-receipt-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    DateFormatPipe
  ],
  template: `
    <div class="receipt-modal-container">
      <div class="dialog-header no-print">
        <h2 mat-dialog-title>Official Fee Receipt</h2>
        <div class="header-actions">
          <button mat-flat-button color="primary" (click)="printReceipt()">
            <mat-icon>print</mat-icon>
            <span>Print Receipt</span>
          </button>
          <button mat-icon-button mat-dialog-close>
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <!-- PRINTABLE RECEIPT TEMPLATE -->
        <div class="receipt-sheet" id="printable-receipt">
          <!-- INSTITUTION HEADER -->
          <div class="receipt-header">
            <div class="school-logo">
              <mat-icon>school</mat-icon>
            </div>
            <div class="school-title">
              <h1>DELHI PUBLIC SCHOOL</h1>
              <p class="school-sub">CBSE Affiliation No. 2130001 | School Code: 08001</p>
              <p class="school-addr">Sector XII, R.K. Puram, New Delhi - 110022</p>
            </div>
            <div class="receipt-badge">
              <span class="badge-title">FEE RECEIPT</span>
              <span class="badge-no">{{ receipt.receiptNumber }}</span>
            </div>
          </div>

          <mat-divider></mat-divider>

          <!-- RECEIPT META INFO -->
          <div class="meta-grid">
            <div class="meta-item">
              <span class="meta-label">Student Name:</span>
              <span class="meta-val">{{ receipt.studentName }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Admission No:</span>
              <span class="meta-val code">{{ receipt.admissionNumber }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Class & Section:</span>
              <span class="meta-val">{{ receipt.className }} - {{ receipt.sectionName }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Academic Session:</span>
              <span class="meta-val">{{ receipt.academicYearName }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Payment Date:</span>
              <span class="meta-val">{{ receipt.paymentDate | dateFormat:'mediumDate' }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Payment Mode:</span>
              <span class="meta-val badge-mode">{{ receipt.paymentMode }}</span>
            </div>
            <div class="meta-item" *ngIf="receipt.transactionReference">
              <span class="meta-label">Transaction Ref:</span>
              <span class="meta-val code">{{ receipt.transactionReference }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Cashier / Staff:</span>
              <span class="meta-val">{{ receipt.cashierUsername || 'Accounts' }}</span>
            </div>
          </div>

          <!-- ITEMIZED FEE PARTICULARS -->
          <table class="receipt-table">
            <thead>
              <tr>
                <th class="text-left">#</th>
                <th class="text-left">Fee Head Particulars</th>
                <th class="text-right">Net Due (₹)</th>
                <th class="text-right">Amount Paid (₹)</th>
                <th class="text-right">Balance (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of receipt.items; let idx = index">
                <td>{{ idx + 1 }}</td>
                <td>
                  <strong>{{ item.feeHeadName }}</strong>
                  <span class="sub-code">({{ item.feeHeadCode }})</span>
                </td>
                <td class="text-right">₹{{ item.netAmount | number:'1.2-2' }}</td>
                <td class="text-right font-bold">₹{{ item.amountPaid | number:'1.2-2' }}</td>
                <td class="text-right">₹{{ item.remainingAmount | number:'1.2-2' }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" class="total-label text-right">TOTAL AMOUNT RECEIVED:</td>
                <td class="total-amount text-right">₹{{ receipt.totalAmountPaid | number:'1.2-2' }}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>

          <div class="remarks-box" *ngIf="receipt.remarks">
            <span>Remarks: <em>{{ receipt.remarks }}</em></span>
          </div>

          <!-- SIGNATURES FOOTER -->
          <div class="receipt-footer">
            <div class="signature-block">
              <div class="sig-line"></div>
              <span>Depositor's Signature</span>
            </div>
            <div class="seal-block">
              <div class="seal-stamp">OFFICIAL SEAL</div>
            </div>
            <div class="signature-block">
              <div class="sig-line"></div>
              <span>Accounts Officer / Cashier</span>
            </div>
          </div>
        </div>
      </mat-dialog-content>
    </div>
  `,
  styles: [`
    .receipt-modal-container {
      width: 720px;
      max-width: 95vw;
    }
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
    }
    .dialog-header h2 {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 600;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .dialog-content {
      padding: 20px;
      max-height: 75vh;
      overflow-y: auto;
    }
    .receipt-sheet {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      font-family: inherit;
    }
    .receipt-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
    }
    .school-logo mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #1e3a8a;
    }
    .school-title {
      flex: 1;
      text-align: center;
    }
    .school-title h1 {
      margin: 0;
      font-size: 1.35rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      color: #1e3a8a;
    }
    .school-sub {
      margin: 2px 0 0 0;
      font-size: 0.75rem;
      font-weight: 600;
      color: #475569;
    }
    .school-addr {
      margin: 2px 0 0 0;
      font-size: 0.75rem;
      color: #64748b;
    }
    .receipt-badge {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
    }
    .badge-title {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #2563eb;
    }
    .badge-no {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.875rem;
      font-weight: 700;
      color: #0f172a;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px 16px;
      padding: 14px 0;
      font-size: 0.8125rem;
    }
    .meta-item {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px dotted #e2e8f0;
      padding-bottom: 4px;
    }
    .meta-label {
      color: #64748b;
      font-weight: 500;
    }
    .meta-val {
      color: #0f172a;
      font-weight: 600;
    }
    .meta-val.code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .badge-mode {
      background: #eff6ff;
      color: #1d4ed8;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 0.75rem;
    }
    .receipt-table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 0.8125rem;
    }
    .receipt-table th {
      background: #f1f5f9;
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      font-weight: 700;
      color: #334155;
    }
    .receipt-table td {
      padding: 8px 10px;
      border: 1px solid #e2e8f0;
      color: #1e293b;
    }
    .sub-code {
      font-size: 0.75rem;
      color: #64748b;
      margin-left: 4px;
    }
    .font-bold {
      font-weight: 700;
    }
    .text-left { text-align: left; }
    .text-right { text-align: right; }
    .total-label {
      font-weight: 800;
      color: #0f172a;
      background: #f8fafc;
    }
    .total-amount {
      font-size: 1rem;
      font-weight: 800;
      color: #16a34a;
      background: #f8fafc;
    }
    .remarks-box {
      font-size: 0.75rem;
      color: #64748b;
      margin: 10px 0;
    }
    .receipt-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 36px;
      padding-top: 10px;
    }
    .signature-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      font-size: 0.75rem;
      color: #475569;
    }
    .sig-line {
      width: 150px;
      height: 1px;
      background: #94a3b8;
    }
    .seal-stamp {
      border: 2px dashed #94a3b8;
      border-radius: 50%;
      width: 70px;
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.625rem;
      font-weight: 700;
      color: #94a3b8;
      text-align: center;
    }
    @media print {
      .no-print { display: none !important; }
      .receipt-sheet { border: none !important; box-shadow: none !important; }
    }
  `]
})
export class FeeReceiptDialogComponent {
  receipt = inject<FeeReceiptDto>(MAT_DIALOG_DATA);

  printReceipt(): void {
    window.print();
  }
}
