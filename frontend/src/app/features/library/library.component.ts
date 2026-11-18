import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { IndianCurrencyPipe } from '../../shared/pipes/indian-currency.pipe';

import { LibraryService } from '../../core/services/library.service';
import { StudentService } from '../../core/services/student.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  BookCategoryDto,
  BookDto,
  BookCopyDto,
  BookLoanDto,
  LibraryStatsDto
} from '../../core/models/library.model';

import { CreateBookDialogComponent } from './components/create-book-dialog/create-book-dialog.component';
import { IssueBookDialogComponent } from './components/issue-book-dialog/issue-book-dialog.component';
import { ReturnBookDialogComponent } from './components/return-book-dialog/return-book-dialog.component';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatTooltipModule,
    MatTabsModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    StatCardComponent,
    EmptyStateComponent,
    IndianCurrencyPipe
  ],
  template: `
    <div class="library-container">
      <app-page-header
        title="Library Management System"
        subtitle="Maintain book catalog, accession copy tracking, circulation desk, and overdue fines"
      >
        <button mat-flat-button color="primary" class="header-action-btn" (click)="openCreateBookDialog()">
          <mat-icon>add_box</mat-icon>
          <span>Add Book Title</span>
        </button>
      </app-page-header>

      <!-- KPI STAT CARDS -->
      <div class="stats-grid">
        <app-stat-card
          title="Catalog Titles"
          [value]="stats()?.totalBooks ?? 0"
          icon="auto_stories"
          trend="Unique Titles"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Total Physical Copies"
          [value]="stats()?.totalCopies ?? 0"
          icon="library_books"
          trend="{{ stats()?.availableCopies ?? 0 }} Available"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Currently Issued"
          [value]="stats()?.issuedCopies ?? 0"
          icon="outbox"
          trend="Active Loans"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Overdue Loans"
          [value]="stats()?.overdueLoans ?? 0"
          icon="warning"
          trend="Action Required"
          [trendPositive]="false"
        ></app-stat-card>

        <app-stat-card
          title="Fines Collected"
          [value]="stats()?.totalFinesCollected ? (stats()?.totalFinesCollected | indianCurrency) : '₹0'"
          icon="paid"
          trend="Circulation Revenue"
          [trendPositive]="true"
        ></app-stat-card>
      </div>

      <!-- TABS -->
      <mat-tab-group animationDuration="200ms" class="custom-tabs">
        <!-- TAB 1: BOOK CATALOG -->
        <mat-tab label="Book Catalog & Inventory">
          <div class="tab-body">
            <!-- Filter Ribbon -->
            <div class="filter-card">
              <div class="filters-row">
                <mat-form-field appearance="outline" class="search-field">
                  <mat-label>Search Title, Author, or ISBN</mat-label>
                  <input matInput [(ngModel)]="searchQuery" (keyup.enter)="loadBooks()" placeholder="Type to search..." />
                  <button mat-icon-button matSuffix (click)="loadBooks()">
                    <mat-icon>search</mat-icon>
                  </button>
                </mat-form-field>

                <mat-form-field appearance="outline" class="filter-field">
                  <mat-label>Category / Genre</mat-label>
                  <mat-select [value]="selectedCategoryId()" (selectionChange)="onCategoryChange($event.value)">
                    <mat-option [value]="null">All Categories</mat-option>
                    <mat-option *ngFor="let c of categories()" [value]="c.id">
                      {{ c.name }}
                    </mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
            </div>

            <!-- Loading Spinner -->
            <div *ngIf="loadingBooks()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading catalog...</span>
            </div>

            <!-- Empty State -->
            <div *ngIf="!loadingBooks() && books().length === 0" class="empty-feed">
              <app-empty-state
                icon="menu_book"
                title="No Books Found"
                description="No books match the specified search or category criteria."
                actionLabel="Add Book Title"
                actionIcon="add"
                (actionClick)="openCreateBookDialog()"
              ></app-empty-state>
            </div>

            <!-- Books Grid -->
            <div *ngIf="!loadingBooks() && books().length > 0" class="books-grid">
              <div *ngFor="let b of books()" class="book-card">
                <div class="book-card-header">
                  <span class="category-pill">{{ b.categoryName }}</span>
                  <span class="copies-badge" [class.no-copies]="b.availableCopies === 0">
                    {{ b.availableCopies }} / {{ b.totalCopies }} Available
                  </span>
                </div>

                <div class="book-card-body">
                  <h3 class="book-title">{{ b.title }}</h3>
                  <p class="book-author">By <strong>{{ b.author }}</strong></p>
                  
                  <div class="book-meta">
                    <span *ngIf="b.isbn">ISBN: {{ b.isbn }}</span>
                    <span *ngIf="b.shelfLocation">📍 {{ b.shelfLocation }}</span>
                    <span *ngIf="b.publisher">Pub: {{ b.publisher }}</span>
                  </div>

                  <p *ngIf="b.description" class="book-desc">{{ b.description }}</p>
                </div>

                <div class="book-card-footer">
                  <button
                    mat-flat-button
                    color="primary"
                    class="issue-btn"
                    [disabled]="b.availableCopies === 0"
                    (click)="openIssueDialog(b)"
                  >
                    <mat-icon>outbox</mat-icon>
                    <span>Issue Book</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 2: ACTIVE LOANS -->
        <mat-tab label="Circulation Desk (Active Loans)">
          <div class="tab-body">
            <div *ngIf="loadingLoans()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading active loans...</span>
            </div>

            <div *ngIf="!loadingLoans() && activeLoans().length === 0" class="empty-feed">
              <app-empty-state
                icon="assignment_turned_in"
                title="No Active Loans"
                description="All books are currently in library custody. No copies are checked out."
              ></app-empty-state>
            </div>

            <div *ngIf="!loadingLoans() && activeLoans().length > 0" class="table-container">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Accession No.</th>
                    <th>Book Details</th>
                    <th>Borrower</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let loan of activeLoans()">
                    <td><span class="font-mono font-bold">{{ loan.accessionNumber }}</span></td>
                    <td>
                      <div class="book-col">
                        <span class="font-bold">{{ loan.bookTitle }}</span>
                        <span class="text-muted">{{ loan.bookAuthor }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="borrower-col">
                        <span class="font-bold">{{ loan.studentName || loan.staffName }}</span>
                        <span *ngIf="loan.admissionNumber" class="text-muted">Adm: {{ loan.admissionNumber }}</span>
                      </div>
                    </td>
                    <td>{{ loan.issueDate | date:'mediumDate' }}</td>
                    <td>
                      <span [class.overdue-text]="isOverdue(loan.dueDate)">
                        {{ loan.dueDate | date:'mediumDate' }}
                      </span>
                    </td>
                    <td>
                      <span class="status-pill" [class.overdue-pill]="isOverdue(loan.dueDate)">
                        {{ isOverdue(loan.dueDate) ? 'OVERDUE' : loan.status }}
                      </span>
                    </td>
                    <td class="text-right">
                      <button mat-stroked-button color="primary" (click)="openReturnDialog(loan)">
                        <mat-icon>assignment_return</mat-icon>
                        <span>Return</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 3: OVERDUE LOANS & FINES -->
        <mat-tab label="Overdue Loans & Fines">
          <div class="tab-body">
            <div *ngIf="loadingOverdue()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading overdue list...</span>
            </div>

            <div *ngIf="!loadingOverdue() && overdueLoans().length === 0" class="empty-feed">
              <app-empty-state
                icon="check_circle"
                title="No Overdue Books"
                description="All borrowers have returned their books on time or are within the loan period."
              ></app-empty-state>
            </div>

            <div *ngIf="!loadingOverdue() && overdueLoans().length > 0" class="table-container">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Accession No.</th>
                    <th>Book Details</th>
                    <th>Borrower</th>
                    <th>Due Date</th>
                    <th>Accrued Fine</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let loan of overdueLoans()" class="overdue-row">
                    <td><span class="font-mono font-bold">{{ loan.accessionNumber }}</span></td>
                    <td>
                      <div class="book-col">
                        <span class="font-bold">{{ loan.bookTitle }}</span>
                        <span class="text-muted">{{ loan.bookAuthor }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="borrower-col">
                        <span class="font-bold">{{ loan.studentName || loan.staffName }}</span>
                        <span *ngIf="loan.admissionNumber" class="text-muted">Adm: {{ loan.admissionNumber }}</span>
                      </div>
                    </td>
                    <td class="overdue-text font-bold">{{ loan.dueDate | date:'mediumDate' }}</td>
                    <td>
                      <span class="fine-pill">₹{{ loan.fineAmount }}</span>
                    </td>
                    <td class="text-right">
                      <button mat-flat-button color="warn" (click)="openReturnDialog(loan)">
                        <mat-icon>assignment_return</mat-icon>
                        <span>Process Return & Fine</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .library-container {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .header-action-btn {
      mat-icon { margin-right: 6px; }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .custom-tabs {
      ::ng-deep .mat-mdc-tab-body-wrapper { padding-top: 16px; }
    }

    .tab-body {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .filter-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px 4px;

      .filters-row {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;

        .search-field { flex: 2; min-width: 250px; }
        .filter-field { flex: 1; min-width: 200px; }
      }
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      gap: 16px;
      color: #64748b;
    }

    .empty-feed {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 40px 20px;
    }

    .books-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
    }

    .book-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      }
    }

    .book-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: #fafafa;
      border-bottom: 1px solid #f1f5f9;

      .category-pill {
        font-size: 0.72rem;
        font-weight: 700;
        background: #ede9fe;
        color: #6d28d9;
        padding: 2px 8px;
        border-radius: 4px;
      }

      .copies-badge {
        font-size: 0.75rem;
        font-weight: 700;
        color: #15803d;
        background: #dcfce7;
        padding: 2px 8px;
        border-radius: 9999px;

        &.no-copies {
          color: #dc2626;
          background: #fee2e2;
        }
      }
    }

    .book-card-body {
      padding: 16px;
      flex: 1;

      .book-title {
        margin: 0 0 4px;
        font-size: 1.05rem;
        font-weight: 700;
        color: #0f172a;
        line-height: 1.4;
      }

      .book-author {
        margin: 0 0 10px;
        font-size: 0.85rem;
        color: #475569;
      }

      .book-meta {
        display: flex;
        flex-direction: column;
        gap: 2px;
        font-size: 0.78rem;
        color: #64748b;
        margin-bottom: 8px;
      }

      .book-desc {
        margin: 0;
        font-size: 0.82rem;
        color: #64748b;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .book-card-footer {
      padding: 12px 16px;
      border-top: 1px solid #f1f5f9;
      display: flex;
      justify-content: flex-end;

      .issue-btn {
        font-size: 0.8rem;
        height: 34px;
      }
    }

    .table-container {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
    }

    .custom-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;

      th, td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; }
      th { background: #f8fafc; color: #475569; font-weight: 600; text-align: left; }
      tr:hover td { background: #fafafa; }
    }

    .font-mono { font-family: monospace; }
    .font-bold { font-weight: 700; }
    .text-muted { font-size: 0.78rem; color: #64748b; }
    .text-right { text-align: right; }

    .book-col, .borrower-col { display: flex; flex-direction: column; }

    .status-pill {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 9999px;
      background: #dbeafe;
      color: #1d4ed8;

      &.overdue-pill {
        background: #fee2e2;
        color: #dc2626;
      }
    }

    .overdue-text { color: #dc2626; }

    .fine-pill {
      background: #fee2e2;
      color: #dc2626;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 6px;
    }
  `]
})
export class LibraryComponent implements OnInit {
  private libraryService = inject(LibraryService);
  private studentService = inject(StudentService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);

  categories = signal<BookCategoryDto[]>([]);
  books = signal<BookDto[]>([]);
  activeLoans = signal<BookLoanDto[]>([]);
  overdueLoans = signal<BookLoanDto[]>([]);
  stats = signal<LibraryStatsDto | null>(null);
  students: any[] = [];

  selectedCategoryId = signal<number | null>(null);
  searchQuery = '';
  loadingBooks = signal<boolean>(false);
  loadingLoans = signal<boolean>(false);
  loadingOverdue = signal<boolean>(false);

  ngOnInit(): void {
    this.loadStats();
    this.loadCategories();
    this.loadBooks();
    this.loadLoans();
    this.loadStudents();
  }

  loadStats(): void {
    this.libraryService.getLibraryStats().subscribe({
      next: (s) => this.stats.set(s),
      error: () => {}
    });
  }

  loadCategories(): void {
    this.libraryService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats)
    });
  }

  loadBooks(): void {
    this.loadingBooks.set(true);
    this.libraryService.searchBooks(this.searchQuery, this.selectedCategoryId() || undefined).subscribe({
      next: (items) => {
        this.books.set(items);
        this.loadingBooks.set(false);
      },
      error: () => this.loadingBooks.set(false)
    });
  }

  loadLoans(): void {
    this.loadingLoans.set(true);
    this.libraryService.getActiveLoans().subscribe({
      next: (loans) => {
        this.activeLoans.set(loans);
        this.loadingLoans.set(false);
      },
      error: () => this.loadingLoans.set(false)
    });

    this.loadingOverdue.set(true);
    this.libraryService.getOverdueLoans().subscribe({
      next: (overdue) => {
        this.overdueLoans.set(overdue);
        this.loadingOverdue.set(false);
      },
      error: () => this.loadingOverdue.set(false)
    });
  }

  loadStudents(): void {
    this.studentService.searchStudents({ size: 100 }).subscribe({
      next: (res) => {
        this.students = res.data?.content || [];
      }
    });
  }

  onCategoryChange(catId: number | null): void {
    this.selectedCategoryId.set(catId);
    this.loadBooks();
  }

  isOverdue(dueDateStr: string): boolean {
    const due = new Date(dueDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  }

  openCreateBookDialog(): void {
    const ref = this.dialog.open(CreateBookDialogComponent, {
      width: '700px',
      data: { categories: this.categories() }
    });

    ref.afterClosed().subscribe((created: boolean) => {
      if (created) {
        this.loadBooks();
        this.loadStats();
      }
    });
  }

  openIssueDialog(book: BookDto): void {
    this.libraryService.getCopies(book.id).subscribe({
      next: (copies) => {
        const available = copies.filter(c => c.status === 'AVAILABLE');
        if (available.length === 0) {
          this.notification.error('No copies available for issue');
          return;
        }

        const ref = this.dialog.open(IssueBookDialogComponent, {
          width: '600px',
          data: {
            book,
            availableCopies: available,
            students: this.students
          }
        });

        ref.afterClosed().subscribe((issued: boolean) => {
          if (issued) {
            this.loadBooks();
            this.loadLoans();
            this.loadStats();
          }
        });
      }
    });
  }

  openReturnDialog(loan: BookLoanDto): void {
    const ref = this.dialog.open(ReturnBookDialogComponent, {
      width: '560px',
      data: { loan }
    });

    ref.afterClosed().subscribe((returned: boolean) => {
      if (returned) {
        this.loadBooks();
        this.loadLoans();
        this.loadStats();
      }
    });
  }
}
