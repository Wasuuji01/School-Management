import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

import { TimetableService } from '../../core/services/timetable.service';
import { AcademicService } from '../../core/services/academic.service';
import { StaffService } from '../../core/services/staff.service';
import { NotificationService } from '../../core/services/notification.service';
import { TimetableSlotDto, DayOfWeek, SlotType } from '../../core/models/timetable.model';
import { SchoolClass, Section } from '../../core/models/academic.model';
import { StaffDto, Department } from '../../core/models/staff.model';
import { AddSlotDialogComponent } from './components/add-slot-dialog/add-slot-dialog.component';

@Component({
  selector: 'app-timetable',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDialogModule,
    MatTooltipModule,
    MatButtonToggleModule,
    PageHeaderComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="timetable-page">
      <app-page-header
        title="Master Timetable & Weekly Schedules"
        subtitle="Weekly class schedules, period allocation, conflict-checked room bookings, and faculty timetables"
      >
        <div actions class="header-actions">
          <button mat-flat-button color="primary" (click)="openAddSlotDialog()">
            <mat-icon>add</mat-icon>
            <span>Schedule Slot</span>
          </button>
        </div>
      </app-page-header>

      <!-- CONTROL BAR: VIEW MODE & SELECTION -->
      <div class="control-card">
        <div class="mode-toggle">
          <mat-button-toggle-group [(ngModel)]="viewMode" (change)="onModeChange()">
            <mat-button-toggle value="CLASS">
              <mat-icon>school</mat-icon>
              <span>By Class & Section</span>
            </mat-button-toggle>
            <mat-button-toggle value="TEACHER">
              <mat-icon>person</mat-icon>
              <span>By Faculty / Teacher</span>
            </mat-button-toggle>
          </mat-button-toggle-group>
        </div>

        <!-- Class Mode Selectors -->
        <div class="filter-controls" *ngIf="viewMode === 'CLASS'">
          <mat-form-field appearance="outline" class="select-field">
            <mat-label>Class</mat-label>
            <mat-select [(ngModel)]="selectedClassId" (selectionChange)="onClassChange()">
              <mat-option *ngFor="let c of classes()" [value]="c.id">{{ c.name }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="select-field">
            <mat-label>Section</mat-label>
            <mat-select [(ngModel)]="selectedSectionId" (selectionChange)="loadTimetable()">
              <mat-option *ngFor="let s of sections()" [value]="s.id">{{ s.name }}</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <!-- Teacher Mode Selector -->
        <div class="filter-controls" *ngIf="viewMode === 'TEACHER'">
          <mat-form-field appearance="outline" class="select-field teacher-select">
            <mat-label>Faculty Member</mat-label>
            <mat-select [(ngModel)]="selectedTeacherId" (selectionChange)="loadTimetable()">
              <mat-option *ngFor="let t of teachers()" [value]="t.id">
                {{ t.fullName }} ({{ t.employeeCode }}) - {{ t.designation }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- TIMETABLE GRID -->
      <div class="grid-card">
        <div class="loading-overlay" *ngIf="isLoading()">
          <app-loading-spinner message="Loading schedule matrix..."></app-loading-spinner>
        </div>

        <div class="empty-wrap" *ngIf="!isLoading() && slots().length === 0">
          <app-empty-state
            icon="event_busy"
            title="No Timetable Slots Scheduled"
            description="No periods have been assigned for this selection yet."
            actionLabel="Schedule First Period"
            actionIcon="add"
            (action)="openAddSlotDialog()"
          ></app-empty-state>
        </div>

        <div class="table-responsive" *ngIf="!isLoading() && slots().length > 0">
          <table class="timetable-grid">
            <thead>
              <tr>
                <th class="period-col">Period & Time</th>
                <th *ngFor="let day of days">{{ day }}</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of periods">
                <td class="period-cell">
                  <div class="period-info">
                    <span class="p-num">P{{ p.num }}</span>
                    <span class="p-time">{{ p.time }}</span>
                  </div>
                </td>
                <td *ngFor="let day of days" class="slot-cell">
                  <div
                    *ngIf="getSlot(day, p.num) as slot"
                    class="slot-card"
                    [class.break]="slot.slotType === 'BREAK'"
                    [class.lab]="slot.slotType === 'LAB'"
                  >
                    <div class="slot-content">
                      <div class="slot-title">
                        <span class="subj-name">{{ slot.subjectName || (slot.slotType === 'BREAK' ? 'Recess / Break' : 'Homeroom') }}</span>
                        <span class="subj-code" *ngIf="slot.subjectCode">({{ slot.subjectCode }})</span>
                      </div>
                      <div class="slot-meta" *ngIf="slot.slotType !== 'BREAK'">
                        <span class="meta-item" *ngIf="viewMode === 'CLASS' && slot.teacherName">
                          <mat-icon>person</mat-icon> {{ slot.teacherName }}
                        </span>
                        <span class="meta-item" *ngIf="viewMode === 'TEACHER'">
                          <mat-icon>school</mat-icon> {{ slot.className }} - {{ slot.sectionName }}
                        </span>
                        <span class="meta-item" *ngIf="slot.roomNumber">
                          <mat-icon>meeting_room</mat-icon> {{ slot.roomNumber }}
                        </span>
                      </div>
                    </div>
                    <button
                      mat-icon-button
                      class="del-btn"
                      (click)="deleteSlot(slot)"
                      matTooltip="Remove period slot"
                    >
                      <mat-icon>delete_outline</mat-icon>
                    </button>
                  </div>
                  <div *ngIf="!getSlot(day, p.num)" class="empty-slot">
                    <button mat-icon-button class="quick-add" (click)="quickAdd(day, p.num)" matTooltip="Add period">
                      <mat-icon>add</mat-icon>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .timetable-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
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
    .filter-controls {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .select-field {
      width: 170px;
    }
    .select-field.teacher-select {
      width: 320px;
    }
    .select-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none;
    }
    .grid-card {
      background: #ffffff;
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .loading-overlay {
      padding: 48px;
      display: flex;
      justify-content: center;
    }
    .table-responsive {
      overflow-x: auto;
    }
    .timetable-grid {
      width: 100%;
      border-collapse: collapse;
      min-width: 900px;
    }
    .timetable-grid th {
      background: #f8fafc;
      padding: 12px 16px;
      font-size: 0.8125rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #475569;
      border-bottom: 2px solid #e2e8f0;
      border-right: 1px solid #f1f5f9;
      text-align: center;
    }
    .timetable-grid th.period-col {
      width: 130px;
      text-align: left;
    }
    .timetable-grid td {
      border-bottom: 1px solid #f1f5f9;
      border-right: 1px solid #f1f5f9;
      padding: 8px;
      vertical-align: top;
      height: 85px;
    }
    .period-cell {
      background: #fafafa;
    }
    .period-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .p-num {
      font-size: 0.9375rem;
      font-weight: 700;
      color: #1e293b;
    }
    .p-time {
      font-size: 0.75rem;
      color: #64748b;
    }
    .slot-cell {
      position: relative;
    }
    .slot-card {
      height: 100%;
      min-height: 70px;
      display: flex;
      justify-content: space-between;
      background: #eff6ff;
      border-left: 4px solid #3b82f6;
      border-radius: 6px;
      padding: 8px 10px;
      transition: all 0.2s ease;
    }
    .slot-card.break {
      background: #fef3c7;
      border-left-color: #f59e0b;
      align-items: center;
      justify-content: center;
    }
    .slot-card.lab {
      background: #ecfdf5;
      border-left-color: #10b981;
    }
    .slot-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .slot-title {
      font-size: 0.8125rem;
      font-weight: 600;
      color: #0f172a;
    }
    .subj-code {
      font-size: 0.75rem;
      color: #64748b;
      margin-left: 4px;
    }
    .slot-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 0.75rem;
      color: #475569;
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .meta-item mat-icon {
      font-size: 13px;
      width: 13px;
      height: 13px;
      color: #64748b;
    }
    .del-btn {
      width: 28px;
      height: 28px;
      opacity: 0.3;
      transition: opacity 0.2s;
    }
    .slot-card:hover .del-btn {
      opacity: 1;
      color: #ef4444;
    }
    .empty-slot {
      height: 100%;
      min-height: 70px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      border: 1px dashed #e2e8f0;
      background: #ffffff;
    }
    .quick-add {
      opacity: 0;
      color: #94a3b8;
      transition: all 0.2s;
    }
    .empty-slot:hover .quick-add {
      opacity: 1;
      color: #3b82f6;
    }
  `]
})
export class TimetableComponent implements OnInit {
  private timetableService = inject(TimetableService);
  private academicService = inject(AcademicService);
  private staffService = inject(StaffService);
  private dialog = inject(MatDialog);
  private notify = inject(NotificationService);

  isLoading = signal(true);
  slots = signal<TimetableSlotDto[]>([]);
  classes = signal<SchoolClass[]>([]);
  sections = signal<Section[]>([]);
  teachers = signal<StaffDto[]>([]);

  viewMode: 'CLASS' | 'TEACHER' = 'CLASS';
  selectedClassId: number | null = null;
  selectedSectionId: number | null = null;
  selectedTeacherId: number | null = null;

  days = [
    DayOfWeek.MONDAY,
    DayOfWeek.TUESDAY,
    DayOfWeek.WEDNESDAY,
    DayOfWeek.THURSDAY,
    DayOfWeek.FRIDAY,
    DayOfWeek.SATURDAY
  ];

  periods = [
    { num: 1, time: '08:30 - 09:15' },
    { num: 2, time: '09:15 - 10:00' },
    { num: 3, time: '10:00 - 10:45' },
    { num: 4, time: '10:45 - 11:15' },
    { num: 5, time: '11:15 - 12:00' },
    { num: 6, time: '12:00 - 12:45' },
    { num: 7, time: '12:45 - 13:30' },
    { num: 8, time: '13:30 - 14:15' }
  ];

  ngOnInit(): void {
    this.loadPrerequisites();
  }

  private loadPrerequisites(): void {
    this.academicService.getClasses().subscribe({
      next: (res) => {
        if (res.success && res.data.length > 0) {
          this.classes.set(res.data);
          // Prefer Class X or first class
          const defaultClass = res.data.find(c => c.name.includes('Class X')) || res.data[0];
          this.selectedClassId = defaultClass.id;
          this.onClassChange();
        }
      }
    });

    this.staffService.searchStaff({ department: Department.ACADEMICS, size: 100 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.teachers.set(res.data.content);
          if (res.data.content.length > 0) {
            this.selectedTeacherId = res.data.content[0].id;
          }
        }
      }
    });
  }

  onModeChange(): void {
    this.loadTimetable();
  }

  onClassChange(): void {
    if (!this.selectedClassId) return;
    this.academicService.getSections(this.selectedClassId).subscribe({
      next: (res) => {
        if (res.success && res.data.length > 0) {
          this.sections.set(res.data);
          this.selectedSectionId = res.data[0].id;
          this.loadTimetable();
        }
      }
    });
  }

  loadTimetable(): void {
    this.isLoading.set(true);

    if (this.viewMode === 'CLASS') {
      if (!this.selectedSectionId) {
        this.isLoading.set(false);
        this.slots.set([]);
        return;
      }
      this.timetableService.getSectionTimetable(this.selectedSectionId).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success) {
            this.slots.set(res.data);
          }
        },
        error: () => {
          this.isLoading.set(false);
        }
      });
    } else {
      if (!this.selectedTeacherId) {
        this.isLoading.set(false);
        this.slots.set([]);
        return;
      }
      this.timetableService.getTeacherTimetable(this.selectedTeacherId).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success) {
            this.slots.set(res.data);
          }
        },
        error: () => {
          this.isLoading.set(false);
        }
      });
    }
  }

  getSlot(day: DayOfWeek, period: number): TimetableSlotDto | undefined {
    return this.slots().find(s => s.dayOfWeek === day && s.periodNumber === period);
  }

  openAddSlotDialog(): void {
    const dialogRef = this.dialog.open(AddSlotDialogComponent, {
      width: '640px',
      data: {
        classId: this.selectedClassId,
        sectionId: this.selectedSectionId
      }
    });

    dialogRef.afterClosed().subscribe((scheduled) => {
      if (scheduled) {
        this.loadTimetable();
      }
    });
  }

  quickAdd(day: DayOfWeek, period: number): void {
    this.openAddSlotDialog();
  }

  deleteSlot(slot: TimetableSlotDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Timetable Slot',
        message: `Are you sure you want to remove the slot for ${slot.subjectName || slot.slotType} on ${slot.dayOfWeek} Period ${slot.periodNumber}?`,
        confirmText: 'Delete Slot',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.timetableService.deleteSlot(slot.id).subscribe({
          next: (res) => {
            if (res.success) {
              this.notify.success('Period slot removed');
              this.loadTimetable();
            }
          },
          error: (err) => {
            this.notify.error(err.error?.message || 'Failed to remove slot');
          }
        });
      }
    });
  }
}
