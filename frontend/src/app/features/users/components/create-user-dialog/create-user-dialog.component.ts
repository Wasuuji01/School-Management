import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from '../../../../core/services/user.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Role } from '../../../../core/models/user.model';

@Component({
  selector: 'app-create-user-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <mat-icon class="header-icon">person_add</mat-icon>
        <div>
          <h2 mat-dialog-title>Create / Invite User</h2>
          <p class="subtitle">Set up authentication credentials and institutional role access</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="user-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Username</mat-label>
              <input matInput formControlName="username" placeholder="e.g. jdoe_teacher" autocomplete="off" />
              <mat-icon matPrefix>badge</mat-icon>
              <mat-error *ngIf="form.get('username')?.hasError('required')">Username is required</mat-error>
              <mat-error *ngIf="form.get('username')?.hasError('pattern')">Alphanumeric, underscore, or period (3-50 chars)</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Email Address</mat-label>
              <input matInput type="email" formControlName="email" placeholder="e.g. john.doe@school.internal" autocomplete="off" />
              <mat-icon matPrefix>mail</mat-icon>
              <mat-error *ngIf="form.get('email')?.hasError('required')">Email is required</mat-error>
              <mat-error *ngIf="form.get('email')?.hasError('email')">Enter a valid email address</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Phone Number (Optional)</mat-label>
              <input matInput formControlName="phone" placeholder="e.g. 9876543210" maxlength="15" />
              <mat-icon matPrefix>phone</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Initial Temporary Password</mat-label>
              <input matInput type="password" formControlName="password" placeholder="Defaults to School@123 if empty" />
              <mat-icon matPrefix>lock</mat-icon>
              <mat-hint>Min 8 chars, 1 uppercase, 1 number, 1 special</mat-hint>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Institutional Roles</mat-label>
            <mat-select formControlName="roleCodes" multiple placeholder="Select assigned roles">
              @for (role of availableRoles; track role.id) {
                <mat-option [value]="role.code">
                  <span class="role-name">{{ role.name }}</span>
                  <span class="role-code text-muted">({{ role.code }})</span>
                </mat-option>
              }
            </mat-select>
            <mat-icon matPrefix>admin_panel_settings</mat-icon>
            <mat-error *ngIf="form.get('roleCodes')?.hasError('required')">At least one role must be selected</mat-error>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">check</mat-icon>
          <span>{{ submitting ? 'Creating...' : 'Create User' }}</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: var(--spacing-4);
      min-width: 480px;
    }
    .dialog-header {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      margin-bottom: var(--spacing-4);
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
        color: var(--color-text-primary);
      }
      .subtitle {
        margin: 0;
        font-size: var(--font-size-sm);
        color: var(--color-text-secondary);
      }
    }
    .user-form {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
      padding-top: var(--spacing-2);
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--spacing-3);
    }
    .role-name {
      font-weight: 500;
      margin-right: 6px;
    }
    .text-muted {
      font-size: 0.85em;
      color: var(--color-text-secondary);
    }
  `]
})
export class CreateUserDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<CreateUserDialogComponent>);

  availableRoles: Role[] = [];
  submitting = false;

  form: FormGroup = this.fb.group({
    username: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9_.-]{3,50}$/)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: [''],
    roleCodes: [[], [Validators.required]]
  });

  ngOnInit(): void {
    this.userService.getRoles().subscribe({
      next: res => {
        if (res?.data && res.data.length > 0) {
          this.availableRoles = res.data;
        } else {
          this.availableRoles = this.getFallbackRoles();
        }
      },
      error: () => {
        this.availableRoles = this.getFallbackRoles();
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const value = this.form.value;

    this.userService.createUser({
      username: value.username.trim(),
      email: value.email.trim(),
      phone: value.phone?.trim() || undefined,
      password: value.password?.trim() || undefined,
      roleCodes: value.roleCodes
    }).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`User '${value.username}' created successfully.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to create user.');
      }
    });
  }

  private getFallbackRoles(): Role[] {
    return [
      { id: 1, code: 'ROLE_ADMIN', name: 'School Administrator', permissions: [] },
      { id: 2, code: 'ROLE_PRINCIPAL', name: 'Principal / Headmaster', permissions: [] },
      { id: 3, code: 'ROLE_TEACHER', name: 'Faculty / Teacher', permissions: [] },
      { id: 4, code: 'ROLE_ACCOUNTANT', name: 'Accountant / Cashier', permissions: [] },
      { id: 5, code: 'ROLE_RECEPTIONIST', name: 'Front Desk / Receptionist', permissions: [] },
      { id: 6, code: 'ROLE_LIBRARIAN', name: 'Librarian', permissions: [] },
      { id: 7, code: 'ROLE_PARENT', name: 'Parent / Guardian', permissions: [] },
      { id: 8, code: 'ROLE_STUDENT', name: 'Student', permissions: [] }
    ];
  }
}
