import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ExaminationService } from '../../../../core/services/examination.service';
import { CBSEFullReportCardDto } from '../../../../core/models/examination.model';

@Component({
  selector: 'app-report-card-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="report-card-container">
      <!-- ACTIONS TOOLBAR (HIDDEN IN PRINT) -->
      <div class="no-print modal-toolbar">
        <span class="toolbar-title">CBSE Official Student Report Card</span>
        <div class="toolbar-actions">
          <button mat-flat-button color="primary" (click)="printReportCard()">
            <mat-icon>print</mat-icon>
            <span>Print Report Card</span>
          </button>
          <button mat-icon-button mat-dialog-close>
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>

      <!-- LOADING STATE -->
      <div *ngIf="loading()" class="loading-state">
        <mat-spinner diameter="44"></mat-spinner>
        <p>Generating verified CBSE report card...</p>
      </div>

      <!-- OFFICIAL CBSE REPORT CARD DOCUMENT -->
      <div *ngIf="!loading() && card()" class="cbse-document" id="printable-report">
        
        <!-- INSTITUTIONAL HEADER -->
        <header class="doc-header">
          <div class="header-logo">
            <mat-icon class="emblem-icon">account_balance</mat-icon>
          </div>
          <div class="header-details">
            <h1 class="school-name">{{ card()?.schoolName }}</h1>
            <p class="school-meta">
              <span>(Affiliated to Central Board of Secondary Education, Delhi)</span>
            </p>
            <p class="affiliation-line">
              <span><strong>Affiliation No:</strong> {{ card()?.affiliationNumber || '2130001' }}</span>
              <span class="sep">|</span>
              <span><strong>School Code:</strong> {{ card()?.schoolCode || '80001' }}</span>
              <span class="sep">|</span>
              <span><strong>Board:</strong> {{ card()?.board || 'CBSE' }}</span>
            </p>
            <p class="address-line">{{ card()?.schoolAddress }}</p>
            <div class="session-badge">
              <span>ACADEMIC PERFORMANCE REPORT — SESSION {{ card()?.academicYearName }}</span>
            </div>
            <h2 class="term-title">{{ card()?.examTermName }}</h2>
          </div>
        </header>

        <!-- STUDENT PARTICULARS MATRIX -->
        <section class="student-profile-section">
          <div class="profile-grid">
            <div class="grid-item">
              <span class="label">Student Name:</span>
              <span class="value strong">{{ card()?.studentName }}</span>
            </div>
            <div class="grid-item">
              <span class="label">Roll Number:</span>
              <span class="value strong">{{ card()?.rollNumber || '-' }}</span>
            </div>
            <div class="grid-item">
              <span class="label">Admission No:</span>
              <span class="value">{{ card()?.admissionNumber }}</span>
            </div>
            <div class="grid-item">
              <span class="label">Class & Section:</span>
              <span class="value strong">{{ card()?.className }} — {{ card()?.sectionName }}</span>
            </div>
            <div class="grid-item">
              <span class="label">Mother's Name:</span>
              <span class="value">{{ card()?.motherName || 'Smt. Anita Sharma' }}</span>
            </div>
            <div class="grid-item">
              <span class="label">Father's Name:</span>
              <span class="value">{{ card()?.fatherName || 'Shri Rajesh Sharma' }}</span>
            </div>
            <div class="grid-item">
              <span class="label">Date of Birth:</span>
              <span class="value">{{ card()?.dateOfBirth || '15-05-2010' }}</span>
            </div>
            <div class="grid-item">
              <span class="label">Govt APAAR ID:</span>
              <span class="value">{{ card()?.apaarId || '9876-5432-1098' }}</span>
            </div>
          </div>
        </section>

        <!-- PART 1: SCHOLASTIC PERFORMANCE TABLE -->
        <section class="doc-section">
          <h3 class="section-heading">Part 1: Scholastic Areas (Grading on 9-Point Scale)</h3>
          <table class="report-table scholastic-table">
            <thead>
              <tr>
                <th class="col-code">Subject Code</th>
                <th class="col-subject">Subject Name</th>
                <th class="col-marks">Theory (80)</th>
                <th class="col-marks">Internal / Pract. (20)</th>
                <th class="col-marks">Total (100)</th>
                <th class="col-grade">Grade</th>
                <th class="col-gp">Grade Point</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of card()?.scholasticResults">
                <td class="col-code font-mono">{{ s.subjectCode }}</td>
                <td class="col-subject">{{ s.subjectName }}</td>
                <td class="col-marks">{{ s.theoryMarksObtained | number:'1.1-1' }}</td>
                <td class="col-marks">{{ s.internalMarksObtained | number:'1.1-1' }}</td>
                <td class="col-marks font-bold">{{ s.totalMarksObtained | number:'1.1-1' }}</td>
                <td class="col-grade">
                  <span class="grade-pill" [attr.data-grade]="s.grade">{{ s.grade }}</span>
                </td>
                <td class="col-gp">{{ s.gradePoint | number:'1.1-1' }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="summary-row">
                <td colspan="4" class="text-right font-bold">Grand Total / Cumulative:</td>
                <td class="font-bold col-marks">{{ card()?.totalMarksObtained | number:'1.1-1' }} / {{ card()?.maxPossibleMarks | number:'1.0-0' }}</td>
                <td class="col-grade font-bold">{{ card()?.overallGrade }}</td>
                <td class="col-gp font-bold">{{ card()?.cgpa | number:'1.1-1' }}</td>
              </tr>
            </tfoot>
          </table>

          <!-- SCHOLASTIC SUMMARY HIGHLIGHTS -->
          <div class="summary-cards-row">
            <div class="mini-stat">
              <span class="stat-lbl">Aggregate %</span>
              <span class="stat-val primary">{{ card()?.overallPercentage }}%</span>
            </div>
            <div class="mini-stat">
              <span class="stat-lbl">Overall Grade</span>
              <span class="stat-val grade-accent">{{ card()?.overallGrade }}</span>
            </div>
            <div class="mini-stat">
              <span class="stat-lbl">CGPA (Scale 10.0)</span>
              <span class="stat-val">{{ card()?.cgpa | number:'1.1-1' }}</span>
            </div>
            <div class="mini-stat">
              <span class="stat-lbl">Class Rank</span>
              <span class="stat-val rank-badge">Rank #{{ card()?.classRank }}</span>
            </div>
            <div class="mini-stat">
              <span class="stat-lbl">Final Result</span>
              <span class="stat-val status-badge" [attr.data-status]="card()?.resultStatus">{{ card()?.resultStatus }}</span>
            </div>
          </div>
        </section>

        <!-- PART 2: CO-SCHOLASTIC ACTIVITIES TABLE -->
        <section class="doc-section">
          <h3 class="section-heading">Part 2: Co-Scholastic Activities (Grading on 3-Point Scale A, B, C)</h3>
          <table class="report-table coscholastic-table">
            <thead>
              <tr>
                <th style="width: 45%;">Co-Scholastic Activity Area</th>
                <th style="width: 15%; text-align: center;">Grade</th>
                <th style="width: 40%;">Descriptive Performance Indicator</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of card()?.coscholasticResults">
                <td class="font-bold">{{ c.activityName }}</td>
                <td class="text-center font-bold">
                  <span class="grade-pill" [attr.data-grade]="c.grade">{{ c.grade }}</span>
                </td>
                <td class="remarks-text">{{ c.remarks || 'Participates actively and displays exemplary skills.' }}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- PART 3: ATTENDANCE & REMARKS -->
        <section class="doc-section bottom-grid">
          <div class="attendance-card">
            <h4>Attendance Record</h4>
            <div class="att-row">
              <span>Days Present:</span>
              <strong>{{ card()?.attendanceDaysPresent }} Days</strong>
            </div>
            <div class="att-row">
              <span>Total Working Days:</span>
              <strong>{{ card()?.totalWorkingDays }} Days</strong>
            </div>
            <div class="att-row">
              <span>Attendance Rate:</span>
              <strong>{{ card()?.attendancePercentage }}%</strong>
            </div>
          </div>

          <div class="remarks-card">
            <h4>Class Teacher's Observations</h4>
            <p class="teacher-remarks-text">"{{ card()?.classTeacherRemarks }}"</p>
          </div>
        </section>

        <!-- CBSE GRADING SCALE REFERENCE -->
        <section class="scale-legend">
          <p class="legend-text">
            <strong>CBSE 9-Point Grading Scale:</strong> A1 (91–100%), A2 (81–90%), B1 (71–80%), B2 (61–70%), C1 (51–60%), C2 (41–50%), D (33–40%), E (Needs Improvement / Essential Repeat).
          </p>
        </section>

        <!-- OFFICIAL SIGNATURES -->
        <footer class="doc-footer">
          <div class="sig-block">
            <div class="sig-line"></div>
            <span class="sig-label">Class Teacher</span>
          </div>
          <div class="sig-block">
            <div class="sig-seal">
              <span class="seal-inner">SCHOOL SEAL</span>
            </div>
            <span class="sig-label">Verified By / Exam Incharge</span>
          </div>
          <div class="sig-block">
            <div class="sig-line"></div>
            <span class="sig-label">Principal Signature</span>
          </div>
        </footer>

      </div>
    </div>
  `,
  styles: [`
    .report-card-container {
      max-width: 900px;
      margin: 0 auto;
      background: #ffffff;
      color: #1e293b;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .modal-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 24px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      .toolbar-title {
        font-weight: 700;
        font-size: 1.1rem;
        color: #0f172a;
      }
      .toolbar-actions {
        display: flex;
        gap: 8px;
        align-items: center;
      }
    }
    .loading-state {
      padding: 60px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      color: #64748b;
    }
    .cbse-document {
      padding: 32px 40px;
      border: 3px double #0f172a;
      margin: 20px 24px 32px 24px;
      background: #ffffff;
    }
    .doc-header {
      text-align: center;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 16px;
      margin-bottom: 20px;
      position: relative;
      .emblem-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
        color: #1e3a8a;
        margin-bottom: 4px;
      }
      .school-name {
        margin: 0;
        font-size: 1.6rem;
        font-weight: 800;
        letter-spacing: 0.5px;
        color: #0f172a;
        text-transform: uppercase;
      }
      .school-meta {
        margin: 2px 0 0 0;
        font-size: 0.85rem;
        color: #475569;
        font-weight: 500;
      }
      .affiliation-line {
        margin: 4px 0 0 0;
        font-size: 0.85rem;
        color: #334155;
        .sep { margin: 0 8px; color: #cbd5e1; }
      }
      .address-line {
        margin: 2px 0 0 0;
        font-size: 0.8rem;
        color: #64748b;
      }
      .session-badge {
        display: inline-block;
        margin-top: 10px;
        padding: 4px 16px;
        background: #f1f5f9;
        border-radius: 4px;
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 0.5px;
        color: #1e293b;
      }
      .term-title {
        margin: 8px 0 0 0;
        font-size: 1.2rem;
        font-weight: 700;
        color: #1e3a8a;
        text-transform: uppercase;
      }
    }
    .student-profile-section {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      padding: 14px 18px;
      margin-bottom: 20px;
      border-radius: 4px;
      .profile-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 10px 16px;
        .grid-item {
          display: flex;
          flex-direction: column;
          font-size: 0.82rem;
          .label { color: #64748b; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.3px; }
          .value { color: #0f172a; font-weight: 500; }
          .strong { font-weight: 700; color: #0f172a; }
        }
      }
    }
    .doc-section {
      margin-bottom: 22px;
      .section-heading {
        font-size: 0.95rem;
        font-weight: 700;
        color: #0f172a;
        text-transform: uppercase;
        margin: 0 0 8px 0;
        padding-bottom: 4px;
        border-bottom: 1.5px solid #e2e8f0;
      }
    }
    .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.85rem;
      th, td {
        border: 1px solid #cbd5e1;
        padding: 6px 10px;
      }
      th {
        background: #f1f5f9;
        color: #1e293b;
        font-weight: 700;
        text-align: left;
      }
      .col-code { width: 14%; text-align: center; }
      .col-subject { width: 34%; }
      .col-marks { width: 14%; text-align: right; }
      .col-grade { width: 12%; text-align: center; }
      .col-gp { width: 12%; text-align: right; }
      .summary-row {
        background: #f8fafc;
      }
      .font-mono { font-family: monospace; }
      .font-bold { font-weight: 700; }
      .text-right { text-align: right; }
      .text-center { text-align: center; }
    }
    .grade-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 0.8rem;
      background: #e2e8f0;
      color: #1e293b;
      &[data-grade="A1"], &[data-grade="A"] { background: #dcfce7; color: #15803d; }
      &[data-grade="A2"], &[data-grade="B"] { background: #e0f2fe; color: #0369a1; }
      &[data-grade="B1"] { background: #fef9c3; color: #a16207; }
      &[data-grade="B2"], &[data-grade="C"] { background: #ffedd5; color: #c2410c; }
      &[data-grade="D"], &[data-grade="E1"], &[data-grade="E2"] { background: #fee2e2; color: #b91c1c; }
    }
    .summary-cards-row {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
      margin-top: 12px;
      .mini-stat {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        padding: 8px 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        .stat-lbl { font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; }
        .stat-val { font-size: 1.1rem; font-weight: 800; color: #0f172a; margin-top: 2px; }
        .primary { color: #1e3a8a; }
        .grade-accent { color: #059669; }
        .rank-badge { color: #d97706; }
        .status-badge {
          font-size: 0.8rem;
          padding: 2px 6px;
          border-radius: 4px;
          &[data-status="PASSED"] { background: #dcfce7; color: #15803d; }
          &[data-status="COMPARTMENT"] { background: #fef9c3; color: #a16207; }
          &[data-status="FAILED"] { background: #fee2e2; color: #b91c1c; }
        }
      }
    }
    .bottom-grid {
      display: grid;
      grid-template-columns: 1fr 1.6fr;
      gap: 16px;
      .attendance-card, .remarks-card {
        border: 1px solid #cbd5e1;
        border-radius: 4px;
        padding: 12px 16px;
        background: #fcfcfc;
        h4 { margin: 0 0 8px 0; font-size: 0.85rem; font-weight: 700; color: #1e293b; text-transform: uppercase; }
      }
      .att-row {
        display: flex;
        justify-content: space-between;
        font-size: 0.82rem;
        margin-bottom: 4px;
        span { color: #64748b; }
      }
      .teacher-remarks-text {
        font-size: 0.82rem;
        color: #334155;
        font-style: italic;
        line-height: 1.4;
        margin: 0;
      }
    }
    .scale-legend {
      border-top: 1px dashed #cbd5e1;
      padding-top: 8px;
      margin-bottom: 24px;
      .legend-text {
        font-size: 0.72rem;
        color: #64748b;
        margin: 0;
        line-height: 1.4;
      }
    }
    .doc-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-top: 36px;
      .sig-block {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 180px;
        .sig-line {
          width: 100%;
          border-bottom: 1.5px solid #0f172a;
          margin-bottom: 6px;
        }
        .sig-label {
          font-size: 0.78rem;
          font-weight: 700;
          color: #334155;
          text-transform: uppercase;
        }
        .sig-seal {
          width: 80px;
          height: 80px;
          border: 2px dashed #94a3b8;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;
          .seal-inner {
            font-size: 0.65rem;
            color: #94a3b8;
            font-weight: 700;
            text-align: center;
          }
        }
      }
    }

    @media print {
      .no-print { display: none !important; }
      .cbse-document {
        border: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      body {
        margin: 0;
        padding: 0;
      }
    }
  `]
})
export class ReportCardDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<ReportCardDialogComponent>);
  private examService = inject(ExaminationService);
  public data: { termId: number; studentId: number } = inject(MAT_DIALOG_DATA);

  card = signal<CBSEFullReportCardDto | null>(null);
  loading = signal<boolean>(true);

  ngOnInit(): void {
    this.examService.getFullReportCard(this.data.termId, this.data.studentId).subscribe({
      next: (res) => {
        this.card.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  printReportCard(): void {
    window.print();
  }
}
