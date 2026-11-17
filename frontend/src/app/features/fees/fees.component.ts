import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

import { FinanceService } from '../../core/services/finance.service';
import { StudentService } from '../../core/services/student.service';
import { AcademicService } from '../../core/services/academic.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  FeeHeadDto,
  FeeStructureDto,
  FeeConcessionDto,
  StudentFeeAllocationDto,
  FeeReceiptDto,
  DefaulterReportDto,
  FinanceOverviewDto
} from '../../core/models/finance.model';
import { StudentDto } from '../../core/models/student.model';
import { SchoolClass } from '../../core/models/academic.model';
import { CollectFeeDialogComponent } from './components/collect-fee-dialog/collect-fee-dialog.component';
import { FeeReceiptDialogComponent } from './components/fee-receipt-dialog/fee-receipt-dialog.component';
import { CreateFeeHeadDialogComponent } from './components/create-fee-head-dialog/create-fee-head-dialog.component';
import { CreateFeeStructureDialogComponent } from './components/create-fee-structure-dialog/create-fee-structure-dialog.component';

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatTooltipModule,
    MatTabsModule,
    PageHeaderComponent,
    StatCardComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    SearchInputComponent,
    InitialsPipe,
    DateFormatPipe
  ],
  template: `
    <div class="fees-page">
      <app-page-header
        title="Fee Accounting & Collections"
        subtitle="Institutional fee structures, student ledgers, receipt generation, and defaulters management"
      >
        <div actions class="header-actions">
          <button mat-stroked-button (click)="openCreateHeadDialog()">
            <mat-icon>category</mat-icon>
            <span>New Fee Head</span>
          </button>
          <button mat-flat-button color="primary" (click)="openCreateStructureDialog()">
            <mat-icon>add</mat-icon>
            <span>Set Class Fee Rate</span>
          </button>
        </div>
      </app-page-header>

      <!-- KPI METRICS ROW -->
      <div class="metrics-grid">
        <app-stat-card
          title="Total Billed"
          [value]="'₹' + ((overview()?.totalBilled || 0) | number:'1.0-0')"
          icon="account_balance_wallet"
        ></app-stat-card>
        <app-stat-card
          title="Total Collected"
          [value]="'₹' + ((overview()?.totalCollected || 0) | number:'1.0-0')"
          icon="payments"
          [trend]="(overview()?.collectionPercentage || 0) + '% Collected'"
          [trendPositive]="(overview()?.collectionPercentage || 0) >= 75"
        ></app-stat-card>
        <app-stat-card
          title="Outstanding Balance"
          [value]="'₹' + ((overview()?.totalOutstanding || 0) | number:'1.0-0')"
          icon="pending_actions"
        ></app-stat-card>
        <app-stat-card
          title="Active Defaulters"
          [value]="overview()?.totalDefaulters || 0"
          icon="warning"
        ></app-stat-card>
      </div>

      <!-- TABS -->
      <mat-tab-group animationDuration="200ms" class="custom-tabs">
        <!-- TAB 1: COLLECT FEES & STUDENT LEDGER -->
        <mat-tab label="Fee Collection & Ledger">
          <div class="tab-body">
            <!-- STUDENT LOOKUP CARD -->
            <div class="control-card">
              <div class="search-box">
                <app-search-input
                  placeholder="Search student by name or admission number to collect fees..."
                  (search)="onStudentSearch($event)"
                ></app-search-input>
              </div>

              <!-- Student Quick Selector Dropdown -->
              <mat-form-field appearance="outline" class="student-select">
                <mat-label>Select Student</mat-label>
                <mat-select [(ngModel)]="selectedStudentId" (selectionChange)="onStudentSelected()">
                  <mat-option *ngFor="let s of students()" [value]="s.id">
                    {{ s.fullName }} ({{ s.admissionNumber }}) - {{ s.className }} {{ s.sectionName }}
                  </mat-option>
                </mat-select>
              </mat-form-field>
            </div>

            <!-- SELECTED STUDENT HERO & DUES -->
            <div class="ledger-card" *ngIf="selectedStudent()">
              <div class="ledger-hero">
                <div class="avatar">{{ selectedStudent()!.fullName | initials }}</div>
                <div class="student-meta">
                  <h3 class="student-name">{{ selectedStudent()!.fullName }}</h3>
                  <div class="meta-tags">
                    <span class="tag"><mat-icon>tag</mat-icon> {{ selectedStudent()!.admissionNumber }}</span>
                    <span class="tag"><mat-icon>school</mat-icon> {{ selectedStudent()!.className }} - {{ selectedStudent()!.sectionName }}</span>
                    <span class="tag" *ngIf="selectedStudent()!.rollNumber"><mat-icon>badge</mat-icon> Roll: {{ selectedStudent()!.rollNumber }}</span>
                  </div>
                </div>
                <button mat-flat-button color="primary" class="collect-btn" (click)="openCollectFeeDialog(selectedStudent()!)">
                  <mat-icon>add_card</mat-icon>
                  <span>Collect Payment</span>
                </button>
              </div>

              <!-- STUDENT DUES TABLE -->
              <div class="dues-table-wrap">
                <div class="table-title">
                  <h4>Fee Dues Ledger</h4>
                  <span class="outstanding-pill" *ngIf="studentOutstanding() > 0">
                    Total Due: ₹{{ studentOutstanding() | number:'1.2-2' }}
                  </span>
                  <span class="cleared-pill" *ngIf="studentOutstanding() === 0">
                    <mat-icon>check_circle</mat-icon> All Fees Cleared
                  </span>
                </div>

                <div class="empty-wrap" *ngIf="studentDues().length === 0">
                  <app-empty-state
                    icon="receipt_long"
                    title="No Fee Allocations"
                    description="No fee items assigned to this student."
                  ></app-empty-state>
                </div>

                <table class="custom-table" *ngIf="studentDues().length > 0">
                  <thead>
                    <tr>
                      <th>Fee Particulars</th>
                      <th>Period</th>
                      <th>Due Date</th>
                      <th class="text-right">Original (₹)</th>
                      <th class="text-right">Discount (₹)</th>
                      <th class="text-right">Net Due (₹)</th>
                      <th class="text-right">Paid (₹)</th>
                      <th class="text-right">Balance (₹)</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let due of studentDues()">
                      <td>
                        <strong>{{ due.feeHeadName }}</strong>
                        <span class="sub-code">({{ due.feeHeadCode }})</span>
                      </td>
                      <td>{{ due.feePeriod }}</td>
                      <td>{{ due.dueDate | dateFormat:'mediumDate' }}</td>
                      <td class="text-right">₹{{ due.originalAmount | number:'1.2-2' }}</td>
                      <td class="text-right">₹{{ due.discountAmount | number:'1.2-2' }}</td>
                      <td class="text-right">₹{{ due.netAmount | number:'1.2-2' }}</td>
                      <td class="text-right text-success">₹{{ due.paidAmount | number:'1.2-2' }}</td>
                      <td class="text-right font-bold" [class.text-danger]="due.remainingAmount > 0">
                        ₹{{ due.remainingAmount | number:'1.2-2' }}
                      </td>
                      <td>
                        <app-status-badge [status]="due.status"></app-status-badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- RECENT TRANSACTIONS TABLE -->
            <div class="recent-card">
              <div class="recent-header">
                <h3>Recent Collection Transactions</h3>
                <span class="count-lbl">{{ recentPayments().length }} transactions</span>
              </div>

              <table class="custom-table" *ngIf="recentPayments().length > 0">
                <thead>
                  <tr>
                    <th>Receipt No</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Date</th>
                    <th>Payment Mode</th>
                    <th class="text-right">Amount (₹)</th>
                    <th>Cashier</th>
                    <th class="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let p of recentPayments()">
                    <td><span class="receipt-pill">{{ p.receiptNumber }}</span></td>
                    <td><strong>{{ p.studentName }}</strong></td>
                    <td>{{ p.className }} - {{ p.sectionName }}</td>
                    <td>{{ p.paymentDate | dateFormat:'mediumDate' }}</td>
                    <td><span class="mode-tag">{{ p.paymentMode }}</span></td>
                    <td class="text-right font-bold text-success">₹{{ p.totalAmountPaid | number:'1.2-2' }}</td>
                    <td>{{ p.cashierUsername || 'Accounts' }}</td>
                    <td class="text-right">
                      <button mat-icon-button (click)="viewReceipt(p)" matTooltip="View / Print Receipt">
                        <mat-icon>receipt</mat-icon>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 2: DEFAULTERS & AGING -->
        <mat-tab label="Defaulters & Dues Aging">
          <div class="tab-body">
            <div class="table-container">
              <div class="table-toolbar">
                <div>
                  <h3>Fee Defaulters Directory</h3>
                  <p>Students with overdue fee installments past due dates</p>
                </div>
                <span class="aging-legend">
                  <span class="badge normal">&le; 30d</span>
                  <span class="badge warning">31-60d</span>
                  <span class="badge critical">&gt; 60d</span>
                </span>
              </div>

              <div class="empty-wrap" *ngIf="defaulters().length === 0">
                <app-empty-state
                  icon="verified"
                  title="Zero Overdue Dues"
                  description="All student fee accounts are currently up to date!"
                ></app-empty-state>
              </div>

              <table class="custom-table" *ngIf="defaulters().length > 0">
                <thead>
                  <tr>
                    <th>Adm No</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Guardian & Phone</th>
                    <th>Overdue Items</th>
                    <th>Earliest Due</th>
                    <th>Aging</th>
                    <th class="text-right">Overdue Amount (₹)</th>
                    <th class="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let def of defaulters()">
                    <td><span class="adm-pill">{{ def.admissionNumber }}</span></td>
                    <td><strong>{{ def.studentName }}</strong></td>
                    <td>{{ def.className }} - {{ def.sectionName }}</td>
                    <td>
                      <div class="contact-entry">
                        <span>{{ def.parentName }}</span>
                        <small class="phone">{{ def.parentPhone }}</small>
                      </div>
                    </td>
                    <td>{{ def.overdueInstallmentsCount }} items</td>
                    <td>{{ def.earliestDueDate | dateFormat:'mediumDate' }}</td>
                    <td>
                      <span
                        class="aging-pill"
                        [class.critical]="def.daysOverdue > 60"
                        [class.warning]="def.daysOverdue > 30 && def.daysOverdue <= 60"
                      >
                        {{ def.daysOverdue }} days
                      </span>
                    </td>
                    <td class="text-right font-bold text-danger">₹{{ def.totalOverdueAmount | number:'1.2-2' }}</td>
                    <td class="text-right">
                      <button mat-stroked-button color="primary" (click)="quickCollectDefaulter(def)">
                        <mat-icon>add_card</mat-icon>
                        <span>Collect</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 3: FEE STRUCTURES & HEADS CONFIGURATION -->
        <mat-tab label="Fee Structures & Catalog">
          <div class="tab-body">
            <!-- Structures Section -->
            <div class="table-container">
              <div class="table-toolbar">
                <div>
                  <h3>Class-wise Fee Rates</h3>
                  <p>Configured fee schedules across academic classes</p>
                </div>
                <div class="filter-controls">
                  <mat-form-field appearance="outline" class="select-field">
                    <mat-label>Filter Class</mat-label>
                    <mat-select [(ngModel)]="structClassFilter" (selectionChange)="loadFeeStructures()">
                      <mat-option [value]="null">All Classes</mat-option>
                      <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
                    </mat-select>
                  </mat-form-field>
                  <button mat-flat-button color="primary" (click)="openCreateStructureDialog()">
                    <mat-icon>add</mat-icon>
                    <span>Add Fee Structure</span>
                  </button>
                </div>
              </div>

              <table class="custom-table" *ngIf="structures().length > 0">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Fee Head</th>
                    <th>Frequency</th>
                    <th class="text-right">Amount (₹)</th>
                    <th>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let st of structures()">
                    <td><strong>{{ st.className }}</strong></td>
                    <td>
                      <span>{{ st.feeHeadName }}</span>
                      <span class="sub-code">({{ st.feeHeadCode }})</span>
                    </td>
                    <td><span class="period-pill">{{ st.feePeriod }}</span></td>
                    <td class="text-right font-bold">₹{{ st.amount | number:'1.2-2' }}</td>
                    <td>{{ st.dueDate | dateFormat:'mediumDate' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Fee Heads Section -->
            <div class="table-container">
              <div class="table-toolbar">
                <div>
                  <h3>Fee Heads Catalog</h3>
                  <p>Standard institutional accounting heads</p>
                </div>
                <button mat-flat-button color="primary" (click)="openCreateHeadDialog()">
                  <mat-icon>add</mat-icon>
                  <span>Add Fee Head</span>
                </button>
              </div>

              <table class="custom-table" *ngIf="feeHeads().length > 0">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Head Name</th>
                    <th>Frequency</th>
                    <th>Refundable</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let h of feeHeads()">
                    <td><span class="code-pill">{{ h.code }}</span></td>
                    <td><strong>{{ h.name }}</strong></td>
                    <td><span class="period-pill">{{ h.feePeriod }}</span></td>
                    <td>
                      <span class="ref-badge" [class.yes]="h.refundable">{{ h.refundable ? 'Yes' : 'No' }}</span>
                    </td>
                    <td>{{ h.description || '—' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .fees-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .header-actions {
      display: flex;
      gap: 12px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .custom-tabs {
      background: transparent;
    }
    .tab-body {
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .control-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      padding: 16px 20px;
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .search-box {
      flex: 1;
      min-width: 280px;
    }
    .student-select {
      width: 320px;
    }
    .student-select ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none;
    }
    .ledger-card {
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      overflow: hidden;
    }
    .ledger-hero {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px 24px;
      background: linear-gradient(135deg, #f8fafc, #eff6ff);
      border-bottom: 1px solid #e2e8f0;
    }
    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: #ffffff;
      font-size: 1.125rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .student-meta {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .student-name {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 700;
      color: #0f172a;
    }
    .meta-tags {
      display: flex;
      gap: 12px;
      font-size: 0.8125rem;
      color: #64748b;
    }
    .tag {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .tag mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }
    .collect-btn {
      height: 42px;
    }
    .dues-table-wrap {
      padding: 16px 20px;
    }
    .table-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .table-title h4 {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 700;
      color: #0f172a;
    }
    .outstanding-pill {
      font-size: 0.875rem;
      font-weight: 700;
      color: #dc2626;
      background: #fee2e2;
      padding: 4px 12px;
      border-radius: 16px;
    }
    .cleared-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.875rem;
      font-weight: 600;
      color: #16a34a;
      background: #dcfce7;
      padding: 4px 12px;
      border-radius: 16px;
    }
    .cleared-pill mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .recent-card, .table-container {
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      overflow: hidden;
    }
    .recent-header, .table-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
    }
    .recent-header h3, .table-toolbar h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      color: #0f172a;
    }
    .table-toolbar p {
      margin: 2px 0 0 0;
      font-size: 0.8125rem;
      color: #64748b;
    }
    .count-lbl {
      font-size: 0.8125rem;
      color: #64748b;
    }
    .filter-controls {
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .select-field {
      width: 160px;
    }
    .select-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none;
    }
    .custom-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .custom-table th {
      padding: 12px 16px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
    }
    .custom-table td {
      padding: 12px 16px;
      font-size: 0.875rem;
      color: #1e293b;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    .custom-table tr:hover td {
      background-color: #f8fafc;
    }
    .sub-code {
      font-size: 0.75rem;
      color: #64748b;
      margin-left: 4px;
    }
    .text-right { text-align: right; }
    .font-bold { font-weight: 700; }
    .text-success { color: #16a34a; }
    .text-danger { color: #dc2626; }
    .receipt-pill, .adm-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 6px;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #dbeafe;
    }
    .mode-tag {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 12px;
      background: #f1f5f9;
      color: #475569;
    }
    .aging-pill {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 12px;
      background: #fef3c7;
      color: #b45309;
    }
    .aging-pill.warning {
      background: #ffedd5;
      color: #c2410c;
    }
    .aging-pill.critical {
      background: #fee2e2;
      color: #b91c1c;
    }
    .aging-legend {
      display: flex;
      gap: 6px;
      font-size: 0.6875rem;
      font-weight: 700;
    }
    .aging-legend .badge {
      padding: 2px 6px;
      border-radius: 4px;
    }
    .aging-legend .badge.normal { background: #fef3c7; color: #b45309; }
    .aging-legend .badge.warning { background: #ffedd5; color: #c2410c; }
    .aging-legend .badge.critical { background: #fee2e2; color: #b91c1c; }
    .period-pill {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 12px;
      background: #f1f5f9;
      color: #475569;
    }
    .code-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.75rem;
      font-weight: 700;
      color: #0f172a;
    }
    .ref-badge {
      font-size: 0.75rem;
      font-weight: 600;
      color: #64748b;
    }
    .ref-badge.yes { color: #16a34a; font-weight: 700; }
    .contact-entry {
      display: flex;
      flex-direction: column;
    }
    .contact-entry .phone {
      color: #64748b;
    }
  `]
})
export class FeesComponent implements OnInit {
  private financeService = inject(FinanceService);
  private studentService = inject(StudentService);
  private academicService = inject(AcademicService);
  private dialog = inject(MatDialog);
  private notify = inject(NotificationService);

  overview = signal<FinanceOverviewDto | null>(null);
  students = signal<StudentDto[]>([]);
  classes = signal<SchoolClass[]>([]);
  recentPayments = signal<FeeReceiptDto[]>([]);
  defaulters = signal<DefaulterReportDto[]>([]);
  structures = signal<FeeStructureDto[]>([]);
  feeHeads = signal<FeeHeadDto[]>([]);

  selectedStudentId: number | null = null;
  selectedStudent = signal<StudentDto | null>(null);
  studentDues = signal<StudentFeeAllocationDto[]>([]);
  structClassFilter: number | null = null;

  studentOutstanding = computed(() => {
    return this.studentDues()
      .reduce((sum, d) => sum + (d.remainingAmount || 0), 0);
  });

  ngOnInit(): void {
    this.loadOverview();
    this.loadPrerequisites();
    this.loadRecentPayments();
    this.loadDefaulters();
    this.loadFeeStructures();
    this.loadFeeHeads();
  }

  private loadOverview(): void {
    this.financeService.getFinanceOverview().subscribe({
      next: (res) => {
        if (res.success) {
          this.overview.set(res.data);
        }
      }
    });
  }

  private loadPrerequisites(): void {
    this.studentService.searchStudents({ size: 100 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.students.set(res.data.content);
          if (res.data.content.length > 0) {
            this.selectedStudentId = res.data.content[0].id;
            this.onStudentSelected();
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

  onStudentSearch(query: string): void {
    this.studentService.searchStudents({ search: query, size: 50 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.students.set(res.data.content);
          if (res.data.content.length > 0) {
            this.selectedStudentId = res.data.content[0].id;
            this.onStudentSelected();
          }
        }
      }
    });
  }

  onStudentSelected(): void {
    if (!this.selectedStudentId) return;
    const st = this.students().find(s => s.id === this.selectedStudentId);
    if (st) {
      this.selectedStudent.set(st);
      this.loadStudentDues(st.id);
    }
  }

  loadStudentDues(studentId: number): void {
    this.financeService.getStudentDues(studentId).subscribe({
      next: (res) => {
        if (res.success) {
          this.studentDues.set(res.data);
        }
      }
    });
  }

  loadRecentPayments(): void {
    this.financeService.getRecentPayments().subscribe({
      next: (res) => {
        if (res.success) {
          this.recentPayments.set(res.data);
        }
      }
    });
  }

  loadDefaulters(): void {
    this.financeService.getDefaultersReport().subscribe({
      next: (res) => {
        if (res.success) {
          this.defaulters.set(res.data);
        }
      }
    });
  }

  loadFeeStructures(): void {
    this.financeService.getFeeStructures(this.structClassFilter || undefined).subscribe({
      next: (res) => {
        if (res.success) {
          this.structures.set(res.data);
        }
      }
    });
  }

  loadFeeHeads(): void {
    this.financeService.getFeeHeads().subscribe({
      next: (res) => {
        if (res.success) {
          this.feeHeads.set(res.data);
        }
      }
    });
  }

  openCollectFeeDialog(student: StudentDto): void {
    const dialogRef = this.dialog.open(CollectFeeDialogComponent, {
      width: '720px',
      data: student,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((collected) => {
      if (collected) {
        this.loadOverview();
        this.loadStudentDues(student.id);
        this.loadRecentPayments();
        this.loadDefaulters();
      }
    });
  }

  quickCollectDefaulter(def: DefaulterReportDto): void {
    this.studentService.getStudentById(def.studentId).subscribe({
      next: (res) => {
        if (res.success) {
          this.openCollectFeeDialog(res.data);
        }
      }
    });
  }

  viewReceipt(receipt: FeeReceiptDto): void {
    this.dialog.open(FeeReceiptDialogComponent, {
      width: '740px',
      data: receipt
    });
  }

  openCreateHeadDialog(): void {
    const dialogRef = this.dialog.open(CreateFeeHeadDialogComponent, {
      width: '540px'
    });

    dialogRef.afterClosed().subscribe((created) => {
      if (created) {
        this.loadFeeHeads();
      }
    });
  }

  openCreateStructureDialog(): void {
    const dialogRef = this.dialog.open(CreateFeeStructureDialogComponent, {
      width: '560px'
    });

    dialogRef.afterClosed().subscribe((created) => {
      if (created) {
        this.loadFeeStructures();
      }
    });
  }
}
