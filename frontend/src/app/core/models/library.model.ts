export type BookCondition = 'GOOD' | 'DAMAGED' | 'LOST';
export type BookCopyStatus = 'AVAILABLE' | 'ISSUED' | 'RESERVED' | 'MAINTENANCE';
export type BorrowerType = 'STUDENT' | 'STAFF';
export type LoanStatus = 'ISSUED' | 'RETURNED' | 'OVERDUE' | 'LOST';

export interface BookCategoryDto {
  id: number;
  code: string;
  name: string;
  description?: string;
}

export interface BookDto {
  id: number;
  isbn?: string;
  title: string;
  author: string;
  publisher?: string;
  edition?: string;
  publicationYear?: number;
  categoryId: number;
  categoryName: string;
  categoryCode: string;
  shelfLocation?: string;
  totalCopies: number;
  availableCopies: number;
  description?: string;
  createdAt?: string;
}

export interface CreateBookDto {
  isbn?: string;
  title: string;
  author: string;
  publisher?: string;
  edition?: string;
  publicationYear?: number;
  categoryId: number;
  shelfLocation?: string;
  initialCopies?: number;
  copyPrice?: number;
  description?: string;
}

export interface BookCopyDto {
  id: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  accessionNumber: string;
  condition: BookCondition;
  status: BookCopyStatus;
  purchaseDate?: string;
  price?: number;
}

export interface AddBookCopyDto {
  accessionNumber: string;
  condition?: BookCondition;
  purchaseDate?: string;
  price?: number;
}

export interface BookLoanDto {
  id: number;
  bookCopyId: number;
  accessionNumber: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  studentId?: number;
  studentName?: string;
  admissionNumber?: string;
  staffId?: number;
  staffName?: string;
  borrowerType: BorrowerType;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: LoanStatus;
  fineAmount: number;
  finePaid: boolean;
  remarks?: string;
  issuedByName?: string;
}

export interface IssueBookDto {
  bookCopyId: number;
  studentId?: number;
  staffId?: number;
  borrowerType: BorrowerType;
  issueDate?: string;
  dueDate?: string;
  remarks?: string;
}

export interface ReturnBookDto {
  returnDate?: string;
  fineAmount?: number;
  finePaid?: boolean;
  bookCondition?: BookCondition;
  remarks?: string;
}

export interface LibraryStatsDto {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  issuedCopies: number;
  overdueLoans: number;
  totalFinesCollected: number;
}
