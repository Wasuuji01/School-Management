import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

import { LibraryService } from '../../../../core/services/library.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { BookCategoryDto, CreateBookDto } from '../../../../core/models/library.model';

@Component({
  selector: 'app-create-book-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>auto_stories</mat-icon>
        </div>
        <div class="header-text">
          <h2 mat-dialog-title>Add Book to Catalog</h2>
          <p class="subtitle">Enter bibliographic details and generate initial accession copies</p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="form" class="book-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-2">
              <mat-label>Book Title</mat-label>
              <input matInput formControlName="title" placeholder="e.g. NCERT Mathematics for Class X" />
              <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>ISBN (Optional)</mat-label>
              <input matInput formControlName="isbn" placeholder="978-..." />
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Author / Authors</mat-label>
              <input matInput formControlName="author" placeholder="e.g. NCERT Editorial Board" />
              <mat-error *ngIf="form.get('author')?.hasError('required')">Author is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Category / Genre</mat-label>
              <mat-select formControlName="categoryId">
                <mat-option *ngFor="let c of data.categories" [value]="c.id">
                  {{ c.name }} ({{ c.code }})
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('categoryId')?.hasError('required')">Category is required</mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Publisher</mat-label>
              <input matInput formControlName="publisher" placeholder="e.g. Oxford University Press" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Edition</mat-label>
              <input matInput formControlName="edition" placeholder="e.g. 2024 Revised" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Publication Year</mat-label>
              <input matInput type="number" formControlName="publicationYear" placeholder="e.g. 2024" />
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Shelf / Rack Location</mat-label>
              <input matInput formControlName="shelfLocation" placeholder="e.g. Rack A-1, Shelf 2" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Initial Copies to Generate</mat-label>
              <input matInput type="number" formControlName="initialCopies" min="1" max="100" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Copy Price (₹)</mat-label>
              <input matInput type="number" formControlName="copyPrice" min="0" placeholder="e.g. 250" />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description & Summary</mat-label>
            <textarea matInput formControlName="description" rows="3" placeholder="Brief synopsis or syllabus relevance..."></textarea>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button (click)="dialogRef.close(false)">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="!submitting">Save Book Title</span>
          <span *ngIf="submitting">Saving...</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 0;
      min-width: 640px;
      max-width: 740px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px 24px 16px;
      border-bottom: 1px solid #e2e8f0;

      .header-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: #ede9fe;
        color: #7c3aed;
        display: flex;
        align-items: center;
        justify-content: center;

        mat-icon {
          font-size: 28px;
          width: 28px;
          height: 28px;
        }
      }

      .header-text {
        h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
        }

        .subtitle {
          margin: 4px 0 0;
          font-size: 0.85rem;
          color: #64748b;
        }
      }
    }

    .dialog-content {
      padding: 24px;
      max-height: 70vh;
      overflow-y: auto;
    }

    .book-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .full-width {
      width: 100%;
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .flex-1 {
      flex: 1;
    }

    .flex-2 {
      flex: 2;
    }

    .dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      gap: 12px;
    }
  `]
})
export class CreateBookDialogComponent implements OnInit {
  dialogRef = inject(MatDialogRef<CreateBookDialogComponent>);
  data: { categories: BookCategoryDto[] } = inject(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private libraryService = inject(LibraryService);
  private notification = inject(NotificationService);

  submitting = false;
  form!: FormGroup;

  ngOnInit(): void {
    const defaultCat = this.data.categories[0]?.id;
    this.form = this.fb.group({
      title: ['', Validators.required],
      isbn: [''],
      author: ['', Validators.required],
      categoryId: [defaultCat, Validators.required],
      publisher: [''],
      edition: [''],
      publicationYear: [new Date().getFullYear()],
      shelfLocation: [''],
      initialCopies: [3, [Validators.min(0), Validators.max(100)]],
      copyPrice: [200],
      description: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    const dto: CreateBookDto = this.form.value;

    this.libraryService.createBook(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.notification.success('Book title added to library catalog');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error(err?.error?.message || 'Failed to add book title');
      }
    });
  }
}
