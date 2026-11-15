import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

export interface Breadcrumb {
  label: string;
  url?: string;
}

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  template: `
    <div class="page-header">
      <div class="header-left">
        <nav class="breadcrumbs" *ngIf="breadcrumbs && breadcrumbs.length > 0" aria-label="Breadcrumb">
          <ol>
            <li *ngFor="let item of breadcrumbs; let last = last">
              <a *ngIf="!last && item.url" [routerLink]="item.url">{{ item.label }}</a>
              <span *ngIf="last || !item.url" class="current">{{ item.label }}</span>
              <mat-icon *ngIf="!last" class="separator">chevron_right</mat-icon>
            </li>
          </ol>
        </nav>
        <h1 class="page-title">{{ title }}</h1>
        <p class="page-subtitle" *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      <div class="header-actions">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: var(--spacing-6);
      gap: var(--spacing-4);
      flex-wrap: wrap;
    }

    .breadcrumbs {
      margin-bottom: var(--spacing-2);
      ol {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: var(--font-size-xs);
        color: var(--color-text-muted);
      }
      li {
        display: inline-flex;
        align-items: center;
      }
      a {
        color: var(--color-text-secondary);
        text-decoration: none;
        &:hover { color: var(--color-primary); }
      }
      .current {
        color: var(--color-text-primary);
        font-weight: 500;
      }
      .separator {
        font-size: 14px;
        width: 14px;
        height: 14px;
        color: var(--color-text-muted);
      }
    }

    .page-title {
      font-size: var(--font-size-2xl);
      font-weight: 700;
      color: var(--color-text-primary);
      margin: 0;
    }

    .page-subtitle {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      margin: var(--spacing-1) 0 0;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
    }
  `]
})
export class PageHeaderComponent {
  @Input({ required: true }) title!: string;
  @Input() subtitle?: string;
  @Input() breadcrumbs?: Breadcrumb[];
}
