import { Component, inject, OnInit, signal } from '@angular/core';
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
import { MatCheckboxModule } from '@angular/material/checkbox';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

import { ExaminationService } from '../../core/services/examination.service';
import { AcademicService } from '../../core/services/academic.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  ExamTermDto,
  ExamAssessmentDto,
  StudentMarksDto,
  CoscholasticActivityDto,
  StudentCoscholasticGradeDto,
  StudentReportCardDto,
  ExamClassAnalyticsDto,
  ExamTermStatus
} from '../../core/models/examination.model';
import { AcademicYear, SchoolClass, Section, Subject } from '../../core/models/academic.model';

import { CreateExamTermDialogComponent } from './components/create-exam-term-dialog/create-exam-term-dialog.component';
import { CreateAssessmentDialogComponent } from './components/create-assessment-dialog/create-assessment-dialog.component';
import { ReportCardDialogComponent } from './components/report-card-dialog/report-card-dialog.component';

interface EditableMarkRow {
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: number;
  marksObtained?: number;
  maxMarks: number;
  grade?: string;
  absent: boolean;
  remarks?: string;
}

interface EditableCoscholasticRow {
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: number;
  grade: string;
  remarks?: string;
}

@Component({
  selector: 'app-examinations',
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
    MatCheckboxModule,
    PageHeaderComponent,
    StatCardComponent,
    EmptyStateComponent,
    InitialsPipe
  ],
  template: `
    <div class="exams-page">
      <app-page-header
        title="Examinations & CBSE Assessment"
        subtitle="CBSE terms, assessment papers, scholastic marks entry, co-scholastic grades, and official report cards"
      >
        <div actions class="header-actions">
          <button mat-stroked-button (click)="openCreateTermDialog()">
            <mat-icon>add_circle_outline</mat-icon>
            <span>New Exam Cycle</span>
          </button>
          <button mat-flat-button color="primary" (click)="openCreateAssessmentDialog()">
            <mat-icon>post_add</mat-icon>
            <span>Setup Assessment Paper</span>
          </button>
        </div>
      </app-page-header>

      <!-- KPI METRICS ROW -->
      <div class="metrics-grid">
        <app-stat-card
          title="Active Exam Cycle"
          [value]="selectedTerm()?.name || 'No Term Selected'"
          icon="event_note"
          [trend]="selectedTerm()?.status || 'DRAFT'"
          [trendPositive]="selectedTerm()?.status === 'PUBLISHED'"
        ></app-stat-card>
        <app-stat-card
          title="Class Average"
          [value]="(analytics()?.classAveragePercentage || 0) + '%'"
          icon="analytics"
          [trend]="(analytics()?.totalStudents || 0) + ' Students Evaluated'"
        ></app-stat-card>
        <app-stat-card
          title="Overall Pass Rate"
          [value]="(analytics()?.overallPassPercentage || 0) + '%'"
          icon="verified"
          [trendPositive]="(analytics()?.overallPassPercentage || 0) >= 80"
        ></app-stat-card>
        <app-stat-card
          title="Class Topper"
          [value]="analytics()?.topperStudentName || 'N/A'"
          icon="military_tech"
          [trend]="(analytics()?.highestPercentage || 0) + '% Top Score'"
          [trendPositive]="true"
        ></app-stat-card>
      </div>

      <!-- FILTER RIBBON -->
      <div class="filter-card">
        <div class="filters-row">
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Academic Year</mat-label>
            <mat-select [value]="selectedYearId()" (selectionChange)="onYearChange($event.value)">
              <mat-option *ngFor="let y of academicYears()" [value]="y.id">
                {{ y.name }} {{ y.isCurrent ? '(Current)' : '' }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Exam Cycle</mat-label>
            <mat-select [value]="selectedTermId()" (selectionChange)="onTermChange($event.value)">
              <mat-option *ngFor="let t of examTerms()" [value]="t.id">
                {{ t.name }} ({{ t.code }}) - [{{ t.status }}]
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Class</mat-label>
            <mat-select [value]="selectedClassId()" (selectionChange)="onClassChange($event.value)">
              <mat-option *ngFor="let c of classes()" [value]="c.id">
                {{ c.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Section</mat-label>
            <mat-select [value]="selectedSectionId()" (selectionChange)="onSectionChange($event.value)">
              <mat-option *ngFor="let s of sections()" [value]="s.id">
                Section {{ s.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- TABS -->
      <mat-tab-group animationDuration="200ms" class="custom-tabs">
        
        <!-- TAB 1: EXAM CYCLES & PAPERS -->
        <mat-tab label="Exam Cycles & Papers">
          <div class="tab-body">
            
            <!-- CURRENT TERM BANNER -->
            <div *ngIf="selectedTerm()" class="term-status-card">
              <div class="term-info">
                <div class="term-badge">
                  <mat-icon>date_range</mat-icon>
                  <span>{{ selectedTerm()?.code }}</span>
                </div>
                <div class="term-text">
                  <h3>{{ selectedTerm()?.name }}</h3>
                  <p>
                    Duration: {{ selectedTerm()?.startDate }} to {{ selectedTerm()?.endDate }} | Weightage: {{ selectedTerm()?.weightagePercentage }}%
                  </p>
                </div>
              </div>
              <div class="term-actions">
                <span class="status-pill" [attr.data-status]="selectedTerm()?.status">{{ selectedTerm()?.status }}</span>
                <button *ngIf="selectedTerm()?.status === 'DRAFT'" mat-stroked-button (click)="changeTermStatus('ONGOING')">
                  <mat-icon>play_arrow</mat-icon>
                  <span>Open Marks Entry</span>
                </button>
                <button *ngIf="selectedTerm()?.status === 'ONGOING'" mat-stroked-button (click)="changeTermStatus('COMPLETED')">
                  <mat-icon>done_all</mat-icon>
                  <span>Finalize Term Marks</span>
                </button>
                <button *ngIf="selectedTerm()?.status === 'COMPLETED'" mat-flat-button color="primary" (click)="changeTermStatus('PUBLISHED')">
                  <mat-icon>publish</mat-icon>
                  <span>Publish to Portal</span>
                </button>
              </div>
            </div>

            <!-- ASSESSMENT PAPERS TABLE -->
            <div class="data-table-card">
              <div class="card-header">
                <h3>Assessment Papers for {{ getSelectedClassName() }}</h3>
                <button mat-button color="primary" (click)="openCreateAssessmentDialog()">
                  <mat-icon>add</mat-icon>
                  <span>Add Subject Paper</span>
                </button>
              </div>

              <div *ngIf="assessments().length === 0" class="empty-table-state">
                <app-empty-state
                  icon="menu_book"
                  title="No Assessment Papers Configured"
                  description="Setup evaluation papers (Theory, Practical, or Internal Assessment) for this class."
                  actionLabel="Setup Assessment Paper"
                  actionIcon="add"
                  (actionClick)="openCreateAssessmentDialog()"
                ></app-empty-state>
              </div>

              <table *ngIf="assessments().length > 0" class="custom-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Assessment Paper</th>
                    <th>Evaluation Type</th>
                    <th>Max Marks</th>
                    <th>Pass Marks (33%)</th>
                    <th>Exam Date</th>
                    <th class="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let a of assessments()">
                    <td>
                      <div class="subject-cell">
                        <span class="subj-name">{{ a.subjectName }}</span>
                        <span class="subj-code font-mono">{{ a.subjectCode }}</span>
                      </div>
                    </td>
                    <td class="font-bold">{{ a.assessmentName }}</td>
                    <td>
                      <span class="type-pill" [attr.data-type]="a.assessmentType">{{ a.assessmentType }}</span>
                    </td>
                    <td class="font-bold">{{ a.maxMarks | number:'1.0-0' }}</td>
                    <td>{{ a.passMarks | number:'1.1-1' }}</td>
                    <td>{{ a.examDate || 'Scheduled in Term' }}</td>
                    <td class="actions-col">
                      <button mat-stroked-button (click)="selectAssessmentForMarks(a.id)">
                        <mat-icon>edit_note</mat-icon>
                        <span>Enter Marks</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </mat-tab>

        <!-- TAB 2: MARKS ENTRY SPREADSHEET -->
        <mat-tab label="Scholastic Marks Entry">
          <div class="tab-body">
            
            <div class="control-card">
              <div class="control-row">
                <mat-form-field appearance="outline" class="assessment-selector">
                  <mat-label>Select Assessment Paper to Record Marks</mat-label>
                  <mat-select [value]="selectedAssessmentId()" (selectionChange)="onAssessmentChange($event.value)">
                    <mat-option *ngFor="let a of assessments()" [value]="a.id">
                      {{ a.subjectName }} — {{ a.assessmentName }} (Max: {{ a.maxMarks }})
                    </mat-option>
                  </mat-select>
                </mat-form-field>

                <div class="control-actions">
                  <button mat-flat-button color="primary" [disabled]="savingMarks || editableMarks.length === 0" (click)="saveMarks()">
                    <mat-icon>save</mat-icon>
                    <span *ngIf="!savingMarks">Save & Record Marks</span>
                    <span *ngIf="savingMarks">Saving...</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- MARKS SPREADSHEET MATRIX -->
            <div class="data-table-card">
              <div *ngIf="editableMarks.length === 0" class="empty-table-state">
                <app-empty-state
                  icon="assignment"
                  title="No Assessment Selected"
                  description="Choose an assessment paper above to load the student grade sheet."
                ></app-empty-state>
              </div>

              <table *ngIf="editableMarks.length > 0" class="custom-table matrix-table">
                <thead>
                  <tr>
                    <th style="width: 80px;">Roll No</th>
                    <th>Student Name & Admission</th>
                    <th style="width: 140px;">Marks Obtained</th>
                    <th style="width: 110px; text-align: center;">CBSE Grade</th>
                    <th style="width: 100px; text-align: center;">Absent</th>
                    <th>Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let row of editableMarks">
                    <td class="font-bold text-center">#{{ row.rollNumber || '-' }}</td>
                    <td>
                      <div class="student-cell">
                        <div class="avatar">{{ row.studentName | initials }}</div>
                        <div class="student-text">
                          <span class="st-name">{{ row.studentName }}</span>
                          <span class="st-adm font-mono">{{ row.admissionNumber }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="marks-input-wrapper">
                        <input
                          type="number"
                          class="marks-input"
                          [disabled]="row.absent"
                          [(ngModel)]="row.marksObtained"
                          (input)="onMarkInputChange(row)"
                          [min]="0"
                          [max]="row.maxMarks"
                          placeholder="0.0"
                        />
                        <span class="max-hint">/ {{ row.maxMarks }}</span>
                      </div>
                    </td>
                    <td class="text-center">
                      <span class="grade-pill" [attr.data-grade]="row.grade">{{ row.grade || '-' }}</span>
                    </td>
                    <td class="text-center">
                      <mat-checkbox [(ngModel)]="row.absent" (change)="onAbsentChange(row)" color="warn"></mat-checkbox>
                    </td>
                    <td>
                      <input
                        type="text"
                        class="remarks-input"
                        [(ngModel)]="row.remarks"
                        placeholder="e.g. Excellent work / Needs revision"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </mat-tab>

        <!-- TAB 3: CO-SCHOLASTIC ASSESSMENT -->
        <mat-tab label="Co-Scholastic Assessment">
          <div class="tab-body">
            
            <div class="control-card">
              <div class="control-row">
                <mat-form-field appearance="outline" class="assessment-selector">
                  <mat-label>Select Co-Scholastic Activity Area</mat-label>
                  <mat-select [value]="selectedActivityId()" (selectionChange)="onActivityChange($event.value)">
                    <mat-option *ngFor="let act of coscholasticActivities()" [value]="act.id">
                      {{ act.name }} (3-Point Scale A, B, C)
                    </mat-option>
                  </mat-select>
                </mat-form-field>

                <div class="control-actions">
                  <button mat-flat-button color="primary" [disabled]="savingCoscholastic || editableCoscholastic.length === 0" (click)="saveCoscholastic()">
                    <mat-icon>save</mat-icon>
                    <span *ngIf="!savingCoscholastic">Save Co-Scholastic Grades</span>
                    <span *ngIf="savingCoscholastic">Saving...</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="data-table-card">
              <div *ngIf="editableCoscholastic.length === 0" class="empty-table-state">
                <app-empty-state
                  icon="palette"
                  title="No Activity Selected"
                  description="Select a co-scholastic area (Work Education, Art, Health & Physical, Discipline) to record grades."
                ></app-empty-state>
              </div>

              <table *ngIf="editableCoscholastic.length > 0" class="custom-table matrix-table">
                <thead>
                  <tr>
                    <th style="width: 80px;">Roll No</th>
                    <th>Student Name & Admission</th>
                    <th style="width: 220px; text-align: center;">Assigned Grade (A / B / C)</th>
                    <th>Performance Observation / Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let row of editableCoscholastic">
                    <td class="font-bold text-center">#{{ row.rollNumber || '-' }}</td>
                    <td>
                      <div class="student-cell">
                        <div class="avatar">{{ row.studentName | initials }}</div>
                        <div class="student-text">
                          <span class="st-name">{{ row.studentName }}</span>
                          <span class="st-adm font-mono">{{ row.admissionNumber }}</span>
                        </div>
                      </div>
                    </td>
                    <td class="text-center">
                      <div class="grade-toggle-group">
                        <button
                          type="button"
                          class="grade-btn"
                          [class.active]="row.grade === 'A'"
                          (click)="row.grade = 'A'"
                        >A (Outstanding)</button>
                        <button
                          type="button"
                          class="grade-btn"
                          [class.active]="row.grade === 'B'"
                          (click)="row.grade = 'B'"
                        >B (Very Good)</button>
                        <button
                          type="button"
                          class="grade-btn"
                          [class.active]="row.grade === 'C'"
                          (click)="row.grade = 'C'"
                        >C (Fair)</button>
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        class="remarks-input"
                        [(ngModel)]="row.remarks"
                        placeholder="Specific observation on student participation..."
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </mat-tab>

        <!-- TAB 4: OFFICIAL RESULTS & CBSE REPORT CARDS -->
        <mat-tab label="Results & CBSE Report Cards">
          <div class="tab-body">
            
            <div class="control-card">
              <div class="control-row">
                <div class="results-header-text">
                  <h3>Cumulative Term Marksheets & Published Records</h3>
                  <p>Aggregate student scores, attendance metrics, class ranking, and official CBSE report cards</p>
                </div>
                <div class="control-actions">
                  <button mat-flat-button color="primary" [disabled]="compilingReportCards" (click)="compileReportCards()">
                    <mat-icon>auto_awesome</mat-icon>
                    <span *ngIf="!compilingReportCards">Compile & Publish Report Cards</span>
                    <span *ngIf="compilingReportCards">Compiling...</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="data-table-card">
              <div *ngIf="reportCards().length === 0" class="empty-table-state">
                <app-empty-state
                  icon="workspace_premium"
                  title="No Report Cards Generated"
                  description="Click 'Compile & Publish Report Cards' above to calculate aggregate scores, rankings, and CBSE marksheets."
                  actionLabel="Compile Report Cards"
                  actionIcon="auto_awesome"
                  (actionClick)="compileReportCards()"
                ></app-empty-state>
              </div>

              <table *ngIf="reportCards().length > 0" class="custom-table">
                <thead>
                  <tr>
                    <th style="width: 80px;">Rank</th>
                    <th>Student Particulars</th>
                    <th>Total Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>CGPA</th>
                    <th>Attendance</th>
                    <th>Result Status</th>
                    <th class="actions-col">CBSE Report Card</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let rc of reportCards()">
                    <td class="font-bold text-center">
                      <span class="rank-badge-cell" [class.topper]="rc.classRank === 1">
                        {{ rc.classRank === 1 ? '🥇 #1' : '#' + rc.classRank }}
                      </span>
                    </td>
                    <td>
                      <div class="student-cell">
                        <div class="avatar">{{ rc.studentName | initials }}</div>
                        <div class="student-text">
                          <span class="st-name">{{ rc.studentName }}</span>
                          <span class="st-adm font-mono">{{ rc.admissionNumber }}</span>
                        </div>
                      </div>
                    </td>
                    <td class="font-bold">{{ rc.totalMarksObtained | number:'1.1-1' }} / {{ rc.maxPossibleMarks | number:'1.0-0' }}</td>
                    <td class="font-bold primary-text">{{ rc.percentage | number:'1.2-2' }}%</td>
                    <td>
                      <span class="grade-pill" [attr.data-grade]="rc.overallGrade">{{ rc.overallGrade }}</span>
                    </td>
                    <td>{{ rc.cgpa | number:'1.1-1' }}</td>
                    <td>{{ rc.attendanceDaysPresent }} / {{ rc.totalWorkingDays }} Days</td>
                    <td>
                      <span class="status-pill" [attr.data-status]="rc.resultStatus">{{ rc.resultStatus }}</span>
                    </td>
                    <td class="actions-col">
                      <button mat-stroked-button color="primary" (click)="openReportCardDialog(rc.studentId)">
                        <mat-icon>print</mat-icon>
                        <span>View Report Card</span>
                      </button>
                    </td>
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
    .exams-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 0 4px 32px 4px;
    }
    .header-actions {
      display: flex;
      gap: 12px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }
    .filter-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px 4px 20px;
    }
    .filters-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }
    .term-status-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 16px;
      .term-info {
        display: flex;
        align-items: center;
        gap: 16px;
        .term-badge {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          background: #1e3a8a;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          mat-icon { font-size: 20px; width: 20px; height: 20px; }
          span { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; }
        }
        .term-text {
          h3 { margin: 0; font-size: 1.15rem; font-weight: 700; color: #0f172a; }
          p { margin: 2px 0 0 0; font-size: 0.85rem; color: #64748b; }
        }
      }
      .term-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    }
    .status-pill {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.3px;
      text-transform: uppercase;
      background: #e2e8f0;
      color: #334155;
      &[data-status="DRAFT"] { background: #f1f5f9; color: #64748b; }
      &[data-status="ONGOING"] { background: #e0f2fe; color: #0369a1; }
      &[data-status="COMPLETED"] { background: #fef9c3; color: #a16207; }
      &[data-status="PUBLISHED"] { background: #dcfce7; color: #15803d; }
      &[data-status="PASSED"] { background: #dcfce7; color: #15803d; }
      &[data-status="COMPARTMENT"] { background: #fef9c3; color: #a16207; }
      &[data-status="FAILED"] { background: #fee2e2; color: #b91c1c; }
    }
    .type-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 700;
      background: #f1f5f9;
      color: #475569;
      &[data-type="THEORY"] { background: #ede9fe; color: #6d28d9; }
      &[data-type="INTERNAL_ASSESSMENT"] { background: #e0e7ff; color: #4338ca; }
      &[data-type="PRACTICAL"] { background: #dcfce7; color: #15803d; }
    }
    .data-table-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 20px;
        border-bottom: 1px solid #f1f5f9;
        h3 { margin: 0; font-size: 1rem; font-weight: 700; color: #1e293b; }
      }
    }
    .control-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px 4px 20px;
      margin-bottom: 16px;
      .control-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        .assessment-selector {
          flex: 1;
          max-width: 500px;
        }
        .results-header-text {
          h3 { margin: 0; font-size: 1.05rem; font-weight: 700; color: #0f172a; }
          p { margin: 2px 0 0 0; font-size: 0.82rem; color: #64748b; }
        }
      }
    }
    .custom-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
      th, td {
        padding: 12px 16px;
        border-bottom: 1px solid #f1f5f9;
      }
      th {
        background: #f8fafc;
        color: #475569;
        font-weight: 600;
        text-align: left;
      }
      tr:hover td {
        background: #f8fafc;
      }
      .font-mono { font-family: monospace; }
      .font-bold { font-weight: 700; }
      .text-center { text-align: center; }
      .primary-text { color: #1e3a8a; }
    }
    .subject-cell {
      display: flex;
      flex-direction: column;
      .subj-name { font-weight: 600; color: #0f172a; }
      .subj-code { font-size: 0.75rem; color: #64748b; }
    }
    .student-cell {
      display: flex;
      align-items: center;
      gap: 12px;
      .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: #e2e8f0;
        color: #1e293b;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.78rem;
        font-weight: 700;
      }
      .student-text {
        display: flex;
        flex-direction: column;
        .st-name { font-weight: 600; color: #0f172a; }
        .st-adm { font-size: 0.75rem; color: #64748b; }
      }
    }
    .marks-input-wrapper {
      display: flex;
      align-items: center;
      gap: 6px;
      .marks-input {
        width: 68px;
        padding: 6px 8px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        font-size: 0.95rem;
        font-weight: 700;
        text-align: right;
        &:focus {
          border-color: #1e3a8a;
          outline: none;
        }
        &:disabled {
          background: #f1f5f9;
          color: #94a3b8;
        }
      }
      .max-hint {
        font-size: 0.8rem;
        color: #64748b;
      }
    }
    .remarks-input {
      width: 90%;
      padding: 6px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 0.85rem;
      &:focus { border-color: #1e3a8a; outline: none; }
    }
    .grade-pill {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 0.82rem;
      background: #e2e8f0;
      color: #1e293b;
      &[data-grade="A1"], &[data-grade="A"] { background: #dcfce7; color: #15803d; }
      &[data-grade="A2"], &[data-grade="B"] { background: #e0f2fe; color: #0369a1; }
      &[data-grade="B1"] { background: #fef9c3; color: #a16207; }
      &[data-grade="B2"], &[data-grade="C"] { background: #ffedd5; color: #c2410c; }
      &[data-grade="D"], &[data-grade="E1"], &[data-grade="E2"] { background: #fee2e2; color: #b91c1c; }
    }
    .grade-toggle-group {
      display: inline-flex;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      overflow: hidden;
      .grade-btn {
        padding: 6px 12px;
        background: #ffffff;
        border: none;
        border-right: 1px solid #cbd5e1;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        color: #475569;
        &:last-child { border-right: none; }
        &.active {
          background: #1e3a8a;
          color: #ffffff;
        }
      }
    }
    .rank-badge-cell {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.85rem;
      &.topper {
        background: #fef9c3;
        color: #a16207;
        font-weight: 800;
      }
    }
    .empty-table-state {
      padding: 40px 20px;
    }
    .actions-col {
      text-align: right;
    }
  `]
})
export class ExaminationsComponent implements OnInit {
  private dialog = inject(MatDialog);
  private examService = inject(ExaminationService);
  private academicService = inject(AcademicService);
  private notification = inject(NotificationService);

  academicYears = signal<AcademicYear[]>([]);
  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);
  subjects = signal<Subject[]>([]);
  examTerms = signal<ExamTermDto[]>([]);
  assessments = signal<ExamAssessmentDto[]>([]);
  reportCards = signal<StudentReportCardDto[]>([]);
  coscholasticActivities = signal<CoscholasticActivityDto[]>([]);
  analytics = signal<ExamClassAnalyticsDto | null>(null);

  selectedYearId = signal<number | null>(null);
  selectedClassId = signal<number | null>(null);
  selectedSectionId = signal<number | null>(null);
  selectedTermId = signal<number | null>(null);
  selectedTerm = signal<ExamTermDto | null>(null);
  selectedAssessmentId = signal<number | null>(null);
  selectedActivityId = signal<number | null>(null);

  editableMarks: EditableMarkRow[] = [];
  editableCoscholastic: EditableCoscholasticRow[] = [];
  savingMarks = false;
  savingCoscholastic = false;
  compilingReportCards = false;

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.academicService.getAcademicYears().subscribe({
      next: (res) => {
        const years = res.data;
        this.academicYears.set(years);
        const current = years.find(y => y.isCurrent) || years[0];
        if (current) {
          this.selectedYearId.set(current.id);
          this.loadTerms(current.id);
        }
      }
    });

    this.academicService.getClasses().subscribe({
      next: (res) => {
        const cls = res.data;
        this.classes.set(cls);
        const classX = cls.find(c => c.name.toLowerCase().includes('class x')) || cls[0];
        if (classX) {
          this.selectedClassId.set(classX.id);
          this.loadSections(classX.id);
        }
      }
    });

    this.academicService.getSubjects().subscribe({
      next: (res) => this.subjects.set(res.data)
    });

    this.examService.getCoscholasticActivities().subscribe({
      next: (acts) => {
        this.coscholasticActivities.set(acts);
        if (acts.length > 0) {
          this.selectedActivityId.set(acts[0].id);
        }
      }
    });
  }

  loadTerms(yearId: number): void {
    this.examService.getTerms(yearId).subscribe({
      next: (terms) => {
        this.examTerms.set(terms);
        if (terms.length > 0) {
          const ongoingOrPub = terms.find(t => t.status === 'PUBLISHED') || terms.find(t => t.status === 'ONGOING') || terms[0];
          this.selectedTermId.set(ongoingOrPub.id);
          this.selectedTerm.set(ongoingOrPub);
          this.loadAssessments();
        }
      }
    });
  }

  loadSections(classId: number): void {
    this.academicService.getSectionsByClass(classId).subscribe({
      next: (res) => {
        const secs = res.data;
        this.sections.set(secs);
        if (secs.length > 0) {
          this.selectedSectionId.set(secs[0].id);
          this.loadReportCards();
          this.loadAnalytics();
        }
      }
    });
  }

  loadAssessments(): void {
    const termId = this.selectedTermId();
    const classId = this.selectedClassId();
    if (!termId || !classId) return;

    this.examService.getAssessments(termId, classId).subscribe({
      next: (list) => {
        this.assessments.set(list);
        if (list.length > 0) {
          this.selectedAssessmentId.set(list[0].id);
          this.loadMarksSpreadsheet(list[0].id);
        }
      }
    });
  }

  loadMarksSpreadsheet(assessmentId: number): void {
    const sectionId = this.selectedSectionId();
    if (!sectionId) return;

    this.examService.getMarks(assessmentId, sectionId).subscribe({
      next: (marksList) => {
        this.editableMarks = marksList.map(m => ({
          studentId: m.studentId,
          studentName: m.studentName,
          admissionNumber: m.admissionNumber,
          rollNumber: m.rollNumber,
          marksObtained: m.marksObtained,
          maxMarks: m.maxMarks,
          grade: m.grade,
          absent: m.absent,
          remarks: m.remarks
        }));
      }
    });
  }

  loadReportCards(): void {
    const termId = this.selectedTermId();
    const classId = this.selectedClassId();
    const sectionId = this.selectedSectionId();
    if (!termId || !classId || !sectionId) return;

    this.examService.getReportCards(termId, classId, sectionId).subscribe({
      next: (cards) => this.reportCards.set(cards)
    });
  }

  loadAnalytics(): void {
    const termId = this.selectedTermId();
    const classId = this.selectedClassId();
    if (!termId || !classId) return;

    this.examService.getClassAnalytics(termId, classId).subscribe({
      next: (res) => this.analytics.set(res)
    });
  }

  loadCoscholasticSpreadsheet(): void {
    const termId = this.selectedTermId();
    const sectionId = this.selectedSectionId();
    if (!termId || !sectionId) return;

    this.examService.getCoscholasticGrades(termId, sectionId).subscribe({
      next: (grades) => {
        const actId = this.selectedActivityId();
        const filtered = grades.filter(g => g.activityId === actId);
        this.editableCoscholastic = filtered.map(g => ({
          studentId: g.studentId,
          studentName: g.studentName,
          admissionNumber: g.admissionNumber,
          grade: g.grade,
          remarks: g.remarks
        }));
      }
    });
  }

  onYearChange(yearId: number): void {
    this.selectedYearId.set(yearId);
    this.loadTerms(yearId);
  }

  onTermChange(termId: number): void {
    this.selectedTermId.set(termId);
    const t = this.examTerms().find(x => x.id === termId) || null;
    this.selectedTerm.set(t);
    this.loadAssessments();
    this.loadReportCards();
    this.loadAnalytics();
  }

  onClassChange(classId: number): void {
    this.selectedClassId.set(classId);
    this.loadSections(classId);
    this.loadAssessments();
  }

  onSectionChange(sectionId: number): void {
    this.selectedSectionId.set(sectionId);
    const aId = this.selectedAssessmentId();
    if (aId) this.loadMarksSpreadsheet(aId);
    this.loadReportCards();
    this.loadAnalytics();
  }

  onAssessmentChange(assessmentId: number): void {
    this.selectedAssessmentId.set(assessmentId);
    this.loadMarksSpreadsheet(assessmentId);
  }

  onActivityChange(actId: number): void {
    this.selectedActivityId.set(actId);
    this.loadCoscholasticSpreadsheet();
  }

  selectAssessmentForMarks(assessmentId: number): void {
    this.selectedAssessmentId.set(assessmentId);
    this.loadMarksSpreadsheet(assessmentId);
  }

  onMarkInputChange(row: EditableMarkRow): void {
    if (row.marksObtained !== undefined && row.marksObtained !== null && row.maxMarks > 0) {
      const pct = (row.marksObtained / row.maxMarks) * 100;
      if (pct >= 91) row.grade = 'A1';
      else if (pct >= 81) row.grade = 'A2';
      else if (pct >= 71) row.grade = 'B1';
      else if (pct >= 61) row.grade = 'B2';
      else if (pct >= 51) row.grade = 'C1';
      else if (pct >= 41) row.grade = 'C2';
      else if (pct >= 33) row.grade = 'D';
      else if (pct >= 21) row.grade = 'E1';
      else row.grade = 'E2';
    } else {
      row.grade = undefined;
    }
  }

  onAbsentChange(row: EditableMarkRow): void {
    if (row.absent) {
      row.marksObtained = 0;
      row.grade = 'AB';
    } else {
      row.marksObtained = undefined;
      row.grade = undefined;
    }
  }

  saveMarks(): void {
    const assessmentId = this.selectedAssessmentId();
    if (!assessmentId) return;

    this.savingMarks = true;
    const request = {
      assessmentId,
      marksEntries: this.editableMarks.map(m => ({
        studentId: m.studentId,
        marksObtained: m.marksObtained,
        absent: m.absent,
        remarks: m.remarks
      }))
    };

    this.examService.saveBatchMarks(request).subscribe({
      next: () => {
        this.savingMarks = false;
        this.notification.success('Scholastic marks recorded successfully');
        this.loadAnalytics();
      },
      error: (err) => {
        this.savingMarks = false;
        this.notification.error(err.error?.message || 'Failed to record marks');
      }
    });
  }

  saveCoscholastic(): void {
    const termId = this.selectedTermId();
    const actId = this.selectedActivityId();
    if (!termId || !actId) return;

    this.savingCoscholastic = true;
    const request = {
      examTermId: termId,
      activityId: actId,
      gradeEntries: this.editableCoscholastic.map(c => ({
        studentId: c.studentId,
        grade: c.grade || 'A',
        remarks: c.remarks
      }))
    };

    this.examService.saveBatchCoscholasticGrades(request).subscribe({
      next: () => {
        this.savingCoscholastic = false;
        this.notification.success('Co-scholastic grades saved successfully');
      },
      error: (err) => {
        this.savingCoscholastic = false;
        this.notification.error(err.error?.message || 'Failed to save co-scholastic grades');
      }
    });
  }

  compileReportCards(): void {
    const termId = this.selectedTermId();
    const classId = this.selectedClassId();
    const sectionId = this.selectedSectionId();
    if (!termId || !classId || !sectionId) {
      this.notification.error('Please select Term, Class, and Section first');
      return;
    }

    this.compilingReportCards = true;
    this.examService.compileReportCards(termId, classId, sectionId).subscribe({
      next: (cards) => {
        this.compilingReportCards = false;
        this.reportCards.set(cards);
        this.notification.success('Official CBSE report cards compiled and published successfully');
        this.loadAnalytics();
      },
      error: (err) => {
        this.compilingReportCards = false;
        this.notification.error(err.error?.message || 'Failed to compile report cards');
      }
    });
  }

  changeTermStatus(status: ExamTermStatus): void {
    const termId = this.selectedTermId();
    if (!termId) return;

    this.examService.updateTermStatus(termId, status).subscribe({
      next: (updated) => {
        this.selectedTerm.set(updated);
        const terms = this.examTerms().map(t => t.id === updated.id ? updated : t);
        this.examTerms.set(terms);
        this.notification.success(`Term status changed to ${status}`);
      },
      error: (err) => {
        this.notification.error(err.error?.message || 'Failed to update term status');
      }
    });
  }

  openCreateTermDialog(): void {
    const yearId = this.selectedYearId();
    if (!yearId) return;

    const dialogRef = this.dialog.open(CreateExamTermDialogComponent, {
      width: '600px',
      data: { academicYearId: yearId }
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loadTerms(yearId);
      }
    });
  }

  openCreateAssessmentDialog(): void {
    const termId = this.selectedTermId();
    const classId = this.selectedClassId();
    if (!termId || !classId) {
      this.notification.error('Please select Term and Class first');
      return;
    }

    const dialogRef = this.dialog.open(CreateAssessmentDialogComponent, {
      width: '560px',
      data: {
        termId,
        classId,
        subjects: this.subjects()
      }
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loadAssessments();
      }
    });
  }

  openReportCardDialog(studentId: number): void {
    const termId = this.selectedTermId();
    if (!termId) return;

    this.dialog.open(ReportCardDialogComponent, {
      width: '940px',
      maxWidth: '96vw',
      maxHeight: '92vh',
      data: {
        termId,
        studentId
      }
    });
  }

  getSelectedClassName(): string {
    const c = this.classes().find(x => x.id === this.selectedClassId());
    return c ? c.name : 'Selected Class';
  }
}
