import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { UserService } from '../../../../core/services/user.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { User, Role } from '../../../../core/models/user.model';

export interface AssignRolesDialogData {
  user: User;
}

@Component({
  selector: 'app-assign-roles-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <mat-icon class="header-icon">security</mat-icon>
        <div>
          <h2 mat-dialog-title>Manage Roles for {{ data.user.username }}</h2>
          <p class="subtitle">{{ data.user.email }}</p>
        </div>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="roles-form">
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Assigned Institutional Roles</mat-label>
            <mat-select formControlName="roleCodes" multiple placeholder="Select roles">
              @for (role of availableRoles; track role.id) {
                <mat-option [value]="role.code">
                  <span class="role-name">{{ role.name }}</span>
                  <span class="role-code text-muted">({{ role.code }})</span>
                </mat-option>
              }
            </mat-select>
            <mat-icon matPrefix>admin_panel_settings</mat-icon>
            <mat-error *ngIf="form.get('roleCodes')?.hasError('required')">At least one role must be assigned</mat-error>
          </mat-form-field>

          <div class="assigned-preview" *ngIf="form.get('roleCodes')?.value?.length">
            <label class="preview-label">Selected Role Codes:</label>
            <mat-chip-set>
              @for (code of form.get('roleCodes')?.value; track code) {
                <mat-chip>{{ code }}</mat-chip>
              }
            </mat-chip-set>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close [disabled]="submitting">Cancel</button>
        <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || submitting">
          <mat-icon *ngIf="!submitting">save</mat-icon>
          <span>{{ submitting ? 'Updating...' : 'Save Roles' }}</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: var(--spacing-4);
      min-width: 440px;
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
    .roles-form {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-3);
      padding-top: var(--spacing-2);
    }
    .assigned-preview {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
      .preview-label {
        font-size: var(--font-size-xs);
        font-weight: 600;
        color: var(--color-text-secondary);
        text-transform: uppercase;
      }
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
export class AssignRolesDialogComponent implements OnInit {
  readonly data: AssignRolesDialogData = inject(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private notification = inject(NotificationService);
  private dialogRef = inject(MatDialogRef<AssignRolesDialogComponent>);

  availableRoles: Role[] = [];
  submitting = false;

  form: FormGroup = this.fb.group({
    roleCodes: [[], [Validators.required]]
  });

  ngOnInit(): void {
    const currentCodes = this.data.user.roles?.map(r => r.code) || [];
    this.form.patchValue({ roleCodes: currentCodes });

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
    const roleCodes = this.form.value.roleCodes;

    this.userService.assignRoles(this.data.user.id, roleCodes).subscribe({
      next: res => {
        this.submitting = false;
        this.notification.success(`Roles updated for user '${this.data.user.username}'.`);
        this.dialogRef.close(res?.data || true);
      },
      error: err => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to assign roles.');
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
