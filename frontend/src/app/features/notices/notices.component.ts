import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

import { CommunicationService } from '../../core/services/communication.service';
import { AcademicService } from '../../core/services/academic.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  NoticeDto,
  NoticeStatsDto,
  NoticeAudience,
  AcademicEventDto
} from '../../core/models/communication.model';
import { AcademicYear, SchoolClass } from '../../core/models/academic.model';

import { CreateNoticeDialogComponent } from './components/create-notice-dialog/create-notice-dialog.component';
import { CreateEventDialogComponent } from './components/create-event-dialog/create-event-dialog.component';

@Component({
  selector: 'app-notices',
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
    MatTabsModule,
    MatChipsModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    StatCardComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="notices-container">
      <app-page-header
        title="Notices & Institutional Communications"
        subtitle="Broadcast administrative circulars, parent notices, and manage the institutional academic calendar"
      >
        <button
          *ngIf="selectedTabIndex === 0"
          mat-flat-button
          color="primary"
          class="header-action-btn"
          (click)="openCreateNoticeDialog()"
        >
          <mat-icon>campaign</mat-icon>
          <span>Broadcast Notice</span>
        </button>

        <button
          *ngIf="selectedTabIndex === 1"
          mat-flat-button
          color="primary"
          class="header-action-btn"
          (click)="openCreateEventDialog()"
        >
          <mat-icon>add_alert</mat-icon>
          <span>Add Calendar Event</span>
        </button>
      </app-page-header>

      <!-- TABS -->
      <mat-tab-group
        animationDuration="200ms"
        class="custom-tabs"
        [(selectedIndex)]="selectedTabIndex"
      >
        <!-- TAB 1: NOTICES & CIRCULARS -->
        <mat-tab label="Notices & Circulars">
          <div class="tab-body">
            <!-- KPI STAT CARDS -->
            <div class="stats-grid">
              <app-stat-card
                title="Active Circulars"
                [value]="noticeStats()?.totalActive ?? 0"
                icon="campaign"
                trend="Live Announcements"
                [trendPositive]="true"
              ></app-stat-card>

              <app-stat-card
                title="Urgent Alerts"
                [value]="noticeStats()?.urgentCount ?? 0"
                icon="priority_high"
                trend="Priority Broadcasts"
                [trendPositive]="false"
              ></app-stat-card>

              <app-stat-card
                title="Academic Circulars"
                [value]="noticeStats()?.academicCount ?? 0"
                icon="school"
                trend="Curriculum & Exams"
                [trendPositive]="true"
              ></app-stat-card>

              <app-stat-card
                title="Holiday Notices"
                [value]="noticeStats()?.holidayCount ?? 0"
                icon="beach_access"
                trend="School Closures"
                [trendPositive]="true"
              ></app-stat-card>
            </div>

            <!-- FILTER BAR -->
            <div class="filter-card">
              <div class="filters-row">
                <div class="audience-filters">
                  <span class="filter-label">Target Audience:</span>
                  <mat-chip-listbox [value]="selectedAudience()" (change)="onAudienceChange($event.value)">
                    <mat-chip-option value="ALL">All School</mat-chip-option>
                    <mat-chip-option value="STUDENTS">Students</mat-chip-option>
                    <mat-chip-option value="PARENTS">Parents</mat-chip-option>
                    <mat-chip-option value="TEACHERS">Teachers</mat-chip-option>
                    <mat-chip-option value="STAFF">Staff</mat-chip-option>
                  </mat-chip-listbox>
                </div>

                <div class="toggle-filter">
                  <mat-slide-toggle
                    [checked]="showArchived()"
                    (change)="toggleArchivedView($event.checked)"
                    color="primary"
                  >
                    Include Inactive / Archived
                  </mat-slide-toggle>
                </div>
              </div>
            </div>

            <!-- LOADING STATE -->
            <div *ngIf="loadingNotices()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading notices...</span>
            </div>

            <!-- EMPTY STATE -->
            <div *ngIf="!loadingNotices() && notices().length === 0" class="empty-feed">
              <app-empty-state
                icon="campaign"
                title="No Circulars Found"
                description="No notices have been published for the selected audience."
                actionLabel="Broadcast First Circular"
                actionIcon="add"
                (actionClick)="openCreateNoticeDialog()"
              ></app-empty-state>
            </div>

            <!-- NOTICES FEED -->
            <div *ngIf="!loadingNotices() && notices().length > 0" class="notices-grid">
              <div
                *ngFor="let n of notices()"
                class="notice-card"
                [class.urgent]="n.priority === 'URGENT'"
                [class.inactive]="!n.active"
              >
                <div class="notice-card-header">
                  <div class="badges-row">
                    <span class="category-badge">{{ n.category }}</span>
                    <span class="priority-badge" [attr.data-priority]="n.priority">{{ n.priority }}</span>
                    <span class="audience-badge">Audience: {{ n.targetAudience }}</span>
                    <span *ngIf="n.className" class="class-badge">{{ n.className }}</span>
                    <span *ngIf="!n.active" class="archived-pill">ARCHIVED</span>
                  </div>

                  <span class="publish-date">{{ n.publishedAt | date:'mediumDate' }}</span>
                </div>

                <div class="notice-card-body">
                  <h3 class="notice-title">{{ n.title }}</h3>
                  <p class="notice-content">{{ n.content }}</p>

                  <div *ngIf="n.attachmentUrl" class="attachment-row">
                    <a [href]="n.attachmentUrl" target="_blank" rel="noopener" class="attachment-btn">
                      <mat-icon>attach_file</mat-icon>
                      <span>Download Circular PDF / Attachment</span>
                    </a>
                  </div>
                </div>

                <div class="notice-card-footer">
                  <div class="author-info">
                    <mat-icon>person_outline</mat-icon>
                    <span>By: <strong>{{ n.authorName }}</strong></span>
                    <span *ngIf="n.expiresAt" class="expiry-text">
                      • Expires: {{ n.expiresAt | date:'mediumDate' }}
                    </span>
                  </div>

                  <div class="footer-actions">
                    <button
                      mat-button
                      [color]="n.active ? 'warn' : 'primary'"
                      class="toggle-status-btn"
                      (click)="toggleNotice(n)"
                    >
                      <mat-icon>{{ n.active ? 'archive' : 'unarchive' }}</mat-icon>
                      <span>{{ n.active ? 'Archive' : 'Restore' }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 2: ACADEMIC CALENDAR & EVENTS -->
        <mat-tab label="Academic Calendar & Holidays">
          <div class="tab-body">
            <!-- CALENDAR CONTROLS -->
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

                <div class="calendar-filter-chips">
                  <mat-chip-listbox [value]="calendarFilter()" (change)="onCalendarFilterChange($event.value)">
                    <mat-chip-option value="ALL">All Events ({{ events().length }})</mat-chip-option>
                    <mat-chip-option value="HOLIDAYS">Holidays Only ({{ holidayCount }})</mat-chip-option>
                  </mat-chip-listbox>
                </div>
              </div>
            </div>

            <!-- LOADING STATE -->
            <div *ngIf="loadingEvents()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading academic calendar...</span>
            </div>

            <!-- EMPTY STATE -->
            <div *ngIf="!loadingEvents() && filteredEvents.length === 0" class="empty-feed">
              <app-empty-state
                icon="event_note"
                title="No Events Scheduled"
                description="There are no academic events or holidays configured for the selected cycle."
                actionLabel="Schedule Event"
                actionIcon="add"
                (actionClick)="openCreateEventDialog()"
              ></app-empty-state>
            </div>

            <!-- CALENDAR EVENTS GRID -->
            <div *ngIf="!loadingEvents() && filteredEvents.length > 0" class="events-grid">
              <div
                *ngFor="let ev of filteredEvents"
                class="event-card"
                [class.is-holiday]="ev.holiday"
              >
                <div class="event-date-block" [class.holiday-block]="ev.holiday">
                  <mat-icon class="date-icon">{{ ev.holiday ? 'beach_access' : 'event' }}</mat-icon>
                  <div class="date-text">
                    <span class="date-range">{{ formatEventDates(ev.startDate, ev.endDate) }}</span>
                  </div>
                </div>

                <div class="event-details">
                  <div class="event-badges">
                    <span class="event-type-badge" [attr.data-type]="ev.eventType">{{ ev.eventType }}</span>
                    <span *ngIf="ev.holiday" class="holiday-pill">SCHOOL CLOSED</span>
                  </div>

                  <h3 class="event-title">{{ ev.title }}</h3>
                  <p *ngIf="ev.description" class="event-desc">{{ ev.description }}</p>
                </div>

                <div class="event-actions">
                  <button mat-icon-button color="warn" matTooltip="Remove Event" (click)="deleteEvent(ev)">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .notices-container {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .header-action-btn {
      mat-icon {
        margin-right: 6px;
      }
    }

    .custom-tabs {
      ::ng-deep .mat-mdc-tab-body-wrapper {
        padding-top: 16px;
      }
    }

    .tab-body {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }

    .filter-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px;

      .filters-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 16px;

        .audience-filters {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;

          .filter-label {
            font-size: 0.85rem;
            font-weight: 600;
            color: #475569;
          }
        }

        .toggle-filter {
          display: flex;
          align-items: center;
        }

        .filter-field {
          width: 260px;
        }

        .calendar-filter-chips {
          display: flex;
          align-items: center;
        }
      }
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      gap: 16px;
      color: #64748b;
    }

    .empty-feed {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 40px 20px;
    }

    /* NOTICES FEED STYLES */
    .notices-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
      gap: 20px;
    }

    .notice-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      transition: box-shadow 0.2s ease, border-color 0.2s ease;

      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      }

      &.urgent {
        border-left: 4px solid #ef4444;
      }

      &.inactive {
        opacity: 0.65;
        background: #f8fafc;
      }
    }

    .notice-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px 12px;
      border-bottom: 1px solid #f1f5f9;
      background: #fafafa;

      .badges-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;

        .category-badge {
          background: #1e3a8a;
          color: #ffffff;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
          letter-spacing: 0.3px;
        }

        .priority-badge {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;

          &[data-priority="NORMAL"] {
            background: #e2e8f0;
            color: #475569;
          }
          &[data-priority="HIGH"] {
            background: #fef3c7;
            color: #b45309;
          }
          &[data-priority="URGENT"] {
            background: #fee2e2;
            color: #dc2626;
          }
        }

        .audience-badge {
          font-size: 0.7rem;
          background: #e0f2fe;
          color: #0369a1;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 600;
        }

        .class-badge {
          font-size: 0.7rem;
          background: #ede9fe;
          color: #6d28d9;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 600;
        }

        .archived-pill {
          font-size: 0.65rem;
          background: #64748b;
          color: #ffffff;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 700;
        }
      }

      .publish-date {
        font-size: 0.75rem;
        color: #64748b;
        white-space: nowrap;
      }
    }

    .notice-card-body {
      padding: 16px 20px;
      flex: 1;

      .notice-title {
        margin: 0 0 8px;
        font-size: 1.05rem;
        font-weight: 700;
        color: #0f172a;
        line-height: 1.4;
      }

      .notice-content {
        margin: 0;
        font-size: 0.875rem;
        color: #334155;
        line-height: 1.6;
        white-space: pre-line;
      }

      .attachment-row {
        margin-top: 14px;

        .attachment-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.78rem;
          font-weight: 600;
          color: #2563eb;
          background: #eff6ff;
          padding: 6px 12px;
          border-radius: 6px;
          text-decoration: none;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
          }

          &:hover {
            background: #dbeafe;
          }
        }
      }
    }

    .notice-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 20px;
      background: #fafafa;
      border-top: 1px solid #f1f5f9;

      .author-info {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 0.75rem;
        color: #64748b;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }

        .expiry-text {
          color: #b45309;
        }
      }

      .toggle-status-btn {
        font-size: 0.75rem;
        height: 28px;
        padding: 0 8px;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
          margin-right: 4px;
        }
      }
    }

    /* ACADEMIC CALENDAR GRID */
    .events-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .event-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      display: flex;
      align-items: center;
      padding: 16px 20px;
      gap: 20px;
      transition: box-shadow 0.2s ease;

      &:hover {
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      }

      &.is-holiday {
        border-left: 4px solid #f59e0b;
        background: #fffdf5;
      }
    }

    .event-date-block {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 220px;

      .date-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
        color: #3b82f6;
      }

      &.holiday-block .date-icon {
        color: #f59e0b;
      }

      .date-range {
        font-size: 0.9rem;
        font-weight: 700;
        color: #0f172a;
      }
    }

    .event-details {
      flex: 1;

      .event-badges {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;

        .event-type-badge {
          font-size: 0.68rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
          background: #e2e8f0;
          color: #334155;

          &[data-type="HOLIDAY"] { background: #fef3c7; color: #b45309; }
          &[data-type="EXAMINATION"] { background: #fee2e2; color: #dc2626; }
          &[data-type="SPORTS"] { background: #dcfce7; color: #15803d; }
          &[data-type="CULTURAL"] { background: #ede9fe; color: #6d28d9; }
          &[data-type="MEETING"] { background: #e0f2fe; color: #0369a1; }
        }

        .holiday-pill {
          font-size: 0.65rem;
          font-weight: 800;
          color: #d97706;
          background: #fef3c7;
          padding: 2px 6px;
          border-radius: 4px;
        }
      }

      .event-title {
        margin: 0;
        font-size: 1rem;
        font-weight: 700;
        color: #1e293b;
      }

      .event-desc {
        margin: 4px 0 0;
        font-size: 0.82rem;
        color: #64748b;
      }
    }
  `]
})
export class NoticesComponent implements OnInit {
  private commService = inject(CommunicationService);
  private academicService = inject(AcademicService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);

  selectedTabIndex = 0;

  // Notices state
  notices = signal<NoticeDto[]>([]);
  noticeStats = signal<NoticeStatsDto | null>(null);
  selectedAudience = signal<NoticeAudience>('ALL');
  showArchived = signal<boolean>(false);
  loadingNotices = signal<boolean>(false);

  // Calendar state
  academicYears = signal<AcademicYear[]>([]);
  classes = signal<SchoolClass[]>([]);
  selectedYearId = signal<number | null>(null);
  calendarFilter = signal<'ALL' | 'HOLIDAYS'>('ALL');
  events = signal<AcademicEventDto[]>([]);
  loadingEvents = signal<boolean>(false);

  ngOnInit(): void {
    this.loadNoticeStats();
    this.loadNotices();
    this.loadAcademicSetup();
  }

  // Notice operations
  loadNoticeStats(): void {
    this.commService.getNoticeStats().subscribe({
      next: (stats) => this.noticeStats.set(stats),
      error: () => {}
    });
  }

  loadNotices(): void {
    this.loadingNotices.set(true);
    if (this.showArchived()) {
      this.commService.getAllNotices().subscribe({
        next: (items) => {
          const aud = this.selectedAudience();
          const filtered = aud === 'ALL' ? items : items.filter(n => n.targetAudience === aud || n.targetAudience === 'ALL');
          this.notices.set(filtered);
          this.loadingNotices.set(false);
        },
        error: () => this.loadingNotices.set(false)
      });
    } else {
      this.commService.getActiveNotices(this.selectedAudience()).subscribe({
        next: (items) => {
          this.notices.set(items);
          this.loadingNotices.set(false);
        },
        error: () => this.loadingNotices.set(false)
      });
    }
  }

  onAudienceChange(aud: NoticeAudience): void {
    if (!aud) return;
    this.selectedAudience.set(aud);
    this.loadNotices();
  }

  toggleArchivedView(checked: boolean): void {
    this.showArchived.set(checked);
    this.loadNotices();
  }

  toggleNotice(notice: NoticeDto): void {
    const nextState = !notice.active;
    this.commService.toggleNoticeStatus(notice.id, nextState).subscribe({
      next: () => {
        this.notification.success(`Notice ${nextState ? 'restored' : 'archived'} successfully`);
        this.loadNotices();
        this.loadNoticeStats();
      },
      error: () => {
        this.notification.error('Failed to update notice status');
      }
    });
  }

  openCreateNoticeDialog(): void {
    const ref = this.dialog.open(CreateNoticeDialogComponent, {
      width: '680px',
      data: { classes: this.classes() }
    });

    ref.afterClosed().subscribe((created: boolean) => {
      if (created) {
        this.loadNotices();
        this.loadNoticeStats();
      }
    });
  }

  // Academic calendar operations
  loadAcademicSetup(): void {
    this.academicService.getAcademicYears().subscribe({
      next: (res) => {
        const years = res.data;
        this.academicYears.set(years);
        const current = years.find(y => y.isCurrent) || years[0];
        if (current) {
          this.selectedYearId.set(current.id);
          this.loadCalendarEvents(current.id);
        }
      }
    });

    this.academicService.getClasses().subscribe({
      next: (res) => this.classes.set(res.data)
    });
  }

  loadCalendarEvents(yearId: number): void {
    this.loadingEvents.set(true);
    this.commService.getEvents(yearId).subscribe({
      next: (evs) => {
        this.events.set(evs);
        this.loadingEvents.set(false);
      },
      error: () => this.loadingEvents.set(false)
    });
  }

  onYearChange(yearId: number): void {
    this.selectedYearId.set(yearId);
    this.loadCalendarEvents(yearId);
  }

  onCalendarFilterChange(val: 'ALL' | 'HOLIDAYS'): void {
    if (!val) return;
    this.calendarFilter.set(val);
  }

  get filteredEvents(): AcademicEventDto[] {
    const all = this.events();
    if (this.calendarFilter() === 'HOLIDAYS') {
      return all.filter(e => e.holiday);
    }
    return all;
  }

  get holidayCount(): number {
    return this.events().filter(e => e.holiday).length;
  }

  formatEventDates(startDateStr: string, endDateStr: string): string {
    const s = new Date(startDateStr);
    const e = new Date(endDateStr);
    const opt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };

    if (startDateStr === endDateStr) {
      return s.toLocaleDateString(undefined, opt);
    }
    return `${s.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${e.toLocaleDateString(undefined, opt)}`;
  }

  openCreateEventDialog(): void {
    const yearId = this.selectedYearId();
    const ref = this.dialog.open(CreateEventDialogComponent, {
      width: '600px',
      data: {
        academicYears: this.academicYears(),
        defaultYearId: yearId
      }
    });

    ref.afterClosed().subscribe((created: boolean) => {
      if (created && yearId) {
        this.loadCalendarEvents(yearId);
      }
    });
  }

  deleteEvent(event: AcademicEventDto): void {
    if (!confirm(`Are you sure you want to remove "${event.title}" from the calendar?`)) {
      return;
    }

    this.commService.deleteEvent(event.id).subscribe({
      next: () => {
        this.notification.success('Event deleted from calendar');
        const yearId = this.selectedYearId();
        if (yearId) {
          this.loadCalendarEvents(yearId);
        }
      },
      error: () => {
        this.notification.error('Failed to delete event');
      }
    });
  }
}
