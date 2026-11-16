import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuditEventItem } from '../../../../core/services/user.service';
import { DateFormatPipe } from '../../../../shared/pipes/date-format.pipe';

@Component({
  selector: 'app-audit-event-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    DateFormatPipe
  ],
  template: `
    <div class="details-dialog">
      <div class="dialog-header">
        <mat-icon class="header-icon">policy</mat-icon>
        <div>
          <h2 mat-dialog-title>Audit Event #{{ data.event.id }}</h2>
          <p class="subtitle">{{ data.event.action }} &bull; {{ data.event.createdAt | dateFormat:'medium' }}</p>
        </div>
      </div>

      <mat-dialog-content>
        <div class="grid-details">
          <div class="detail-item">
            <span class="label">Actor</span>
            <span class="value">{{ data.event.actorUsername || 'System / Anonymous' }} (ID: {{ data.event.actorUserId || 'N/A' }})</span>
          </div>

          <div class="detail-item">
            <span class="label">Action</span>
            <span class="value action-tag">{{ data.event.action }}</span>
          </div>

          <div class="detail-item">
            <span class="label">Target Entity</span>
            <span class="value">{{ data.event.targetType }} {{ data.event.targetId ? '#' + data.event.targetId : '' }}</span>
          </div>

          <div class="detail-item">
            <span class="label">Status</span>
            <span class="value status-tag" [class.success]="data.event.status === 'SUCCESS'" [class.failed]="data.event.status !== 'SUCCESS'">
              {{ data.event.status }}
            </span>
          </div>

          <div class="detail-item">
            <span class="label">IP Address</span>
            <span class="value mono">{{ data.event.ipAddress || '—' }}</span>
          </div>

          <div class="detail-item">
            <span class="label">Timestamp (UTC/Local)</span>
            <span class="value mono">{{ data.event.createdAt }}</span>
          </div>
        </div>

        <div class="payload-section" *ngIf="data.event.details">
          <span class="label">Raw Payload / Metadata</span>
          <pre class="json-box">{{ formatDetails(data.event.details) }}</pre>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-flat-button color="primary" mat-dialog-close>Close</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .details-dialog {
      padding: var(--spacing-4);
      min-width: 520px;
    }
    .dialog-header {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      margin-bottom: var(--spacing-3);
      .header-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        color: var(--color-primary);
      }
      h2 {
        margin: 0;
        font-size: var(--font-size-lg);
        font-weight: 600;
      }
      .subtitle {
        margin: 0;
        font-size: var(--font-size-sm);
        color: var(--color-text-secondary);
      }
    }
    .grid-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--spacing-3);
      margin-bottom: var(--spacing-4);
    }
    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      .label {
        font-size: var(--font-size-xs);
        font-weight: 600;
        color: var(--color-text-secondary);
        text-transform: uppercase;
      }
      .value {
        font-size: var(--font-size-sm);
        font-weight: 500;
        color: var(--color-text-primary);
      }
    }
    .mono {
      font-family: monospace;
      font-size: 0.9em;
    }
    .action-tag {
      font-weight: 600;
      color: var(--color-primary);
    }
    .status-tag {
      font-weight: 600;
      &.success { color: #059669; }
      &.failed { color: #dc2626; }
    }
    .payload-section {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
      .label {
        font-size: var(--font-size-xs);
        font-weight: 600;
        color: var(--color-text-secondary);
        text-transform: uppercase;
      }
      .json-box {
        background: #1e293b;
        color: #f1f5f9;
        padding: var(--spacing-3);
        border-radius: var(--radius-sm);
        font-size: var(--font-size-xs);
        max-height: 200px;
        overflow-y: auto;
        white-space: pre-wrap;
      }
    }
  `]
})
export class AuditEventDetailsDialogComponent {
  readonly data: { event: AuditEventItem } = inject(MAT_DIALOG_DATA);

  formatDetails(details: string): string {
    try {
      const parsed = JSON.parse(details);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return details;
    }
  }
}
