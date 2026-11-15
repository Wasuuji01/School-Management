import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <mat-card class="forgot-card">
      <div class="header">
        <mat-icon class="icon">lock_reset</mat-icon>
        <h2>Password Recovery</h2>
        <p>Please contact the School IT Administrator or Front Desk to reset your institutional account password.</p>
      </div>
      <div class="actions">
        <a mat-stroked-button routerLink="/auth/login">Back to Sign In</a>
      </div>
    </mat-card>
  `,
  styles: [`
    .forgot-card {
      max-width: 400px;
      padding: var(--spacing-8);
      text-align: center;
      border-radius: var(--radius-lg);
    }
    .icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--color-primary);
      margin-bottom: var(--spacing-3);
    }
    h2 { margin: 0 0 var(--spacing-2); }
    p { color: var(--color-text-secondary); font-size: var(--font-size-sm); margin-bottom: var(--spacing-6); }
    .actions { display: flex; justify-content: center; }
  `]
})
export class ForgotPasswordComponent {}
