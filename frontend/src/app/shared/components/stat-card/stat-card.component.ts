import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterModule],
  template: `
    <div class="stat-card" [class.clickable]="link" [routerLink]="link">
      <div class="stat-header">
        <span class="stat-title">{{ title }}</span>
        <div class="icon-wrapper" [ngStyle]="{'background-color': iconBgColor}">
          <mat-icon [ngStyle]="{'color': iconColor}">{{ icon }}</mat-icon>
        </div>
      </div>
      <div class="stat-value">{{ value }}</div>
      <div class="stat-footer" *ngIf="subtitle">
        <span class="stat-subtitle">{{ subtitle }}</span>
        <span class="stat-trend" *ngIf="trend" [ngClass]="trendPositive ? 'trend-up' : 'trend-down'">
          <mat-icon class="trend-icon">{{ trendPositive ? 'trending_up' : 'trending_down' }}</mat-icon>
          {{ trend }}
        </span>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: var(--spacing-5);
      box-shadow: var(--shadow-sm);
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);

      &.clickable:hover {
        cursor: pointer;
        border-color: var(--color-primary);
        box-shadow: var(--shadow-md);
        transform: translateY(-2px);
      }
    }

    .stat-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .stat-title {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      font-weight: 500;
    }

    .icon-wrapper {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-value {
      font-size: var(--font-size-2xl);
      font-weight: 700;
      color: var(--color-text-primary);
      margin: var(--spacing-1) 0;
    }

    .stat-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: var(--font-size-xs);
    }

    .stat-subtitle {
      color: var(--color-text-muted);
    }

    .stat-trend {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-weight: 600;

      &.trend-up { color: var(--color-success); }
      &.trend-down { color: var(--color-danger); }

      .trend-icon {
        font-size: 14px;
        width: 14px;
        height: 14px;
      }
    }
  `]
})
export class StatCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: string | number;
  @Input({ required: true }) icon!: string;
  @Input() subtitle?: string;
  @Input() trend?: string;
  @Input() trendPositive = true;
  @Input() iconColor = 'var(--color-primary)';
  @Input() iconBgColor = 'var(--color-primary-light)';
  @Input() link?: string;
}
