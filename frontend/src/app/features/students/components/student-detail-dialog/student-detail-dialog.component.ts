import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

import { StudentService } from '../../../../core/services/student.service';
import { StudentDetailDto } from '../../../../core/models/student.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { DateFormatPipe } from '../../../../shared/pipes/date-format.pipe';

@Component({
  selector: 'app-student-detail-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatChipsModule,
    MatTooltipModule,
    StatusBadgeComponent,
    LoadingSpinnerComponent,
    InitialsPipe,
    DateFormatPipe
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="student-hero" *ngIf="detail()">
          <div class="avatar">{{ detail()!.student.fullName | initials }}</div>
          <div class="hero-info">
            <div class="hero-top">
              <h2 class="name">{{ detail()!.student.fullName }}</h2>
              <app-status-badge [status]="detail()!.student.status"></app-status-badge>
            </div>
            <div class="meta-row">
              <span class="meta-item"><mat-icon>school</mat-icon> {{ detail()!.student.className }} - {{ detail()!.student.sectionName }}</span>
              <span class="meta-item"><mat-icon>tag</mat-icon> Adm: {{ detail()!.student.admissionNumber }}</span>
              <span class="meta-item" *ngIf="detail()!.student.rollNumber"><mat-icon>badge</mat-icon> Roll: {{ detail()!.student.rollNumber }}</span>
            </div>
          </div>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="loading-wrap" *ngIf="isLoading()">
        <app-loading-spinner message="Loading student 360 profile..."></app-loading-spinner>
      </div>

      <mat-dialog-content class="dialog-content" *ngIf="!isLoading() && detail()">
        <mat-tab-group animationDuration="200ms">
          <!-- TAB 1: ACADEMIC & PERSONAL -->
          <mat-tab label="Academic & Personal">
            <div class="tab-content">
              <div class="detail-grid">
                <div class="grid-item">
                  <span class="label">Date of Birth</span>
                  <span class="val">{{ detail()!.student.dateOfBirth | dateFormat:'mediumDate' }}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Gender</span>
                  <span class="val">{{ detail()!.student.gender }}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Blood Group</span>
                  <span class="val">{{ detail()!.student.bloodGroup || 'Not specified' }}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Social Category</span>
                  <span class="val">{{ detail()!.student.category }}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Mother Tongue</span>
                  <span class="val">{{ detail()!.student.motherTongue || 'Hindi' }}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Admission Date</span>
                  <span class="val">{{ detail()!.student.admissionDate | dateFormat:'mediumDate' }}</span>
                </div>
              </div>

              <div class="card-section">
                <h3 class="section-title"><mat-icon>verified</mat-icon> CBSE & National Registry Identifiers</h3>
                <div class="detail-grid">
                  <div class="grid-item">
                    <span class="label">APAAR ID (One Nation One ID)</span>
                    <span class="val code-font">{{ detail()!.student.apaarId || 'Pending Generation' }}</span>
                  </div>
                  <div class="grid-item">
                    <span class="label">U-DISE+ PEN</span>
                    <span class="val code-font">{{ detail()!.student.penNumber || 'Pending Allocation' }}</span>
                  </div>
                  <div class="grid-item">
                    <span class="label">Aadhaar Number</span>
                    <span class="val code-font">{{ detail()!.student.aadhaarNumber ? (detail()!.student.aadhaarNumber | slice:0:4) + ' **** ' + (detail()!.student.aadhaarNumber | slice:8:12) : 'Not Provided' }}</span>
                  </div>
                </div>
              </div>

              <div class="card-section" *ngIf="detail()!.student.emergencyContactName || detail()!.student.medicalNotes">
                <h3 class="section-title"><mat-icon>health_and_safety</mat-icon> Emergency & Health Profile</h3>
                <div class="detail-grid">
                  <div class="grid-item" *ngIf="detail()!.student.emergencyContactName">
                    <span class="label">Emergency Contact</span>
                    <span class="val">{{ detail()!.student.emergencyContactName }} ({{ detail()!.student.emergencyContactPhone || 'N/A' }})</span>
                  </div>
                  <div class="grid-item full-span" *ngIf="detail()!.student.medicalNotes">
                    <span class="label">Medical Notes / Allergies</span>
                    <span class="val alert-text">{{ detail()!.student.medicalNotes }}</span>
                  </div>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- TAB 2: PARENTS & GUARDIANS -->
          <mat-tab label="Guardians ({{ detail()!.parents.length }})">
            <div class="tab-content">
              <div class="empty-notice" *ngIf="detail()!.parents.length === 0">
                <mat-icon>family_restroom</mat-icon>
                <span>No guardian details linked to this student record.</span>
              </div>

              <div class="guardian-cards" *ngIf="detail()!.parents.length > 0">
                <div class="guardian-card" *ngFor="let parent of detail()!.parents">
                  <div class="guardian-card-header">
                    <div class="parent-title-group">
                      <span class="parent-role-badge" [class.primary]="parent.isPrimaryContact">
                        {{ parent.relationType }} {{ parent.isPrimaryContact ? '• Primary' : '' }}
                      </span>
                      <span class="parent-name">{{ parent.fullName }}</span>
                    </div>
                  </div>
                  <div class="guardian-card-body">
                    <div class="contact-entry">
                      <mat-icon>phone</mat-icon>
                      <span>{{ parent.phone }}</span>
                    </div>
                    <div class="contact-entry" *ngIf="parent.email">
                      <mat-icon>email</mat-icon>
                      <span>{{ parent.email }}</span>
                    </div>
                    <div class="contact-entry" *ngIf="parent.occupation">
                      <mat-icon>work</mat-icon>
                      <span>{{ parent.occupation }}</span>
                    </div>
                    <div class="contact-entry full-span" *ngIf="parent.residentialAddress">
                      <mat-icon>home</mat-icon>
                      <span>{{ parent.residentialAddress }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- TAB 3: DOCUMENTS & VERIFICATION -->
          <mat-tab label="Documents ({{ detail()!.documents.length }})">
            <div class="tab-content">
              <div class="empty-notice" *ngIf="detail()!.documents.length === 0">
                <mat-icon>folder_open</mat-icon>
                <span>No admission documents or certificates uploaded yet.</span>
              </div>

              <div class="documents-list" *ngIf="detail()!.documents.length > 0">
                <div class="document-item" *ngFor="let doc of detail()!.documents">
                  <div class="doc-icon">
                    <mat-icon>description</mat-icon>
                  </div>
                  <div class="doc-info">
                    <div class="doc-title">{{ doc.documentTitle }}</div>
                    <div class="doc-sub">{{ doc.documentType }} • Uploaded {{ doc.uploadedAt | dateFormat:'mediumDate' }}</div>
                  </div>
                  <span class="doc-status" [class.verified]="doc.verified">
                    <mat-icon>{{ doc.verified ? 'check_circle' : 'pending' }}</mat-icon>
                    <span>{{ doc.verified ? 'Verified' : 'Pending' }}</span>
                  </span>
                </div>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button mat-dialog-close>Close</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 700px;
      max-width: 95vw;
    }
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-color, #e2e8f0);
    }
    .student-hero {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .avatar {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: #ffffff;
      font-size: 1.25rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
    }
    .hero-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .hero-top {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .name {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary, #0f172a);
    }
    .meta-row {
      display: flex;
      gap: 16px;
      font-size: 0.8125rem;
      color: var(--text-secondary, #64748b);
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .meta-item mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    .close-button {
      color: var(--text-tertiary, #94a3b8);
    }
    .loading-wrap {
      padding: 40px;
      display: flex;
      justify-content: center;
    }
    .dialog-content {
      padding: 12px 20px 20px;
      max-height: 68vh;
      overflow-y: auto;
    }
    .tab-content {
      padding: 16px 0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
    }
    .grid-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      background: #f8fafc;
      padding: 8px 12px;
      border-radius: 6px;
      border: 1px solid #f1f5f9;
    }
    .grid-item.full-span {
      grid-column: 1 / -1;
    }
    .label {
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
    }
    .val {
      font-size: 0.875rem;
      font-weight: 500;
      color: #0f172a;
    }
    .code-font {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: #1e40af;
    }
    .alert-text {
      color: #b91c1c;
    }
    .card-section {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px;
    }
    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.875rem;
      font-weight: 600;
      color: #1e293b;
      margin: 0 0 10px 0;
    }
    .section-title mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #3b82f6;
    }
    .empty-notice {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 32px;
      color: #94a3b8;
    }
    .empty-notice mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }
    .guardian-cards {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .guardian-card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
      background: #f8fafc;
    }
    .guardian-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .parent-title-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .parent-role-badge {
      font-size: 0.6875rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 12px;
      background: #e2e8f0;
      color: #475569;
    }
    .parent-role-badge.primary {
      background: #dbeafe;
      color: #1d4ed8;
    }
    .parent-name {
      font-size: 0.9375rem;
      font-weight: 600;
      color: #0f172a;
    }
    .guardian-card-body {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 8px;
      font-size: 0.8125rem;
      color: #475569;
    }
    .contact-entry {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .contact-entry mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #64748b;
    }
    .documents-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .document-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      background: #ffffff;
    }
    .doc-icon {
      color: #3b82f6;
    }
    .doc-info {
      flex: 1;
    }
    .doc-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: #0f172a;
    }
    .doc-sub {
      font-size: 0.75rem;
      color: #64748b;
    }
    .doc-status {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #f59e0b;
    }
    .doc-status.verified {
      color: #16a34a;
    }
    .doc-status mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    .dialog-actions {
      padding: 12px 20px;
      border-top: 1px solid var(--border-color, #e2e8f0);
    }
  `]
})
export class StudentDetailDialogComponent implements OnInit {
  private studentService = inject(StudentService);
  private data = inject<{ studentId: number }>(MAT_DIALOG_DATA);

  isLoading = signal(true);
  detail = signal<StudentDetailDto | null>(null);

  ngOnInit(): void {
    if (this.data?.studentId) {
      this.studentService.getStudentDetail(this.data.studentId).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success) {
            this.detail.set(res.data);
          }
        },
        error: () => {
          this.isLoading.set(false);
        }
      });
    }
  }
}
