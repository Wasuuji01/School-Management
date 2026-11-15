import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="empty-state">
      <div class="icon-circle">
        <mat-icon>{{ icon }}</mat-icon>
      </div>
      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-description" *ngIf="description">{{ description }}</p>
      <button mat-raised-button color="primary" *ngIf="actionLabel" (click)="actionClicked.emit()">
        <mat-icon *ngIf="actionIcon">{{ actionIcon }}</mat-icon>
        {{ actionLabel }}
      </button>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--spacing-12) var(--spacing-6);
      text-align: center;
      background: var(--color-surface);
      border-radius: var(--radius-md);
      border: 1px dashed var(--color-border);
    }

    .icon-circle {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--color-border-light);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: var(--spacing-4);

      mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        color: var(--color-text-muted);
      }
    }

    .empty-title {
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--color-text-primary);
      margin: 0 0 var(--spacing-2);
    }

    .empty-description {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      max-width: 400px;
      margin: 0 0 var(--spacing-6);
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input({ required: true }) title!: string;
  @Input() description?: string;
  @Input() actionLabel?: string;
  @Input() actionIcon?: string;
  @Output() actionClicked = new EventEmitter<void>();
}
