import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="status-badge" [ngClass]="'badge-' + variant">
      <span class="status-dot"></span>
      {{ label || status }}
    </span>
  `,
  styles: [`
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: 600;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .badge-success {
      background-color: var(--color-success-bg);
      color: var(--color-success);
      .status-dot { background-color: var(--color-success); }
    }

    .badge-warning {
      background-color: var(--color-warning-bg);
      color: var(--color-warning);
      .status-dot { background-color: var(--color-warning); }
    }

    .badge-danger {
      background-color: var(--color-danger-bg);
      color: var(--color-danger);
      .status-dot { background-color: var(--color-danger); }
    }

    .badge-info {
      background-color: var(--color-info-bg);
      color: var(--color-info);
      .status-dot { background-color: var(--color-info); }
    }

    .badge-neutral {
      background-color: var(--color-border-light);
      color: var(--color-text-secondary);
      .status-dot { background-color: var(--color-text-muted); }
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status = '';
  @Input() label = '';
  @Input() variant: BadgeVariant = 'neutral';
}
