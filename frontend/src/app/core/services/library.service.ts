import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  BookCategoryDto,
  BookDto,
  CreateBookDto,
  BookCopyDto,
  AddBookCopyDto,
  BookLoanDto,
  IssueBookDto,
  ReturnBookDto,
  LibraryStatsDto
} from '../models/library.model';

@Injectable({
  providedIn: 'root'
})
export class LibraryService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl}/library`;

  getCategories(): Observable<BookCategoryDto[]> {
    return this.http.get<ApiResponse<BookCategoryDto[]>>(`${this.baseUrl}/categories`)
      .pipe(map(res => res.data));
  }

  searchBooks(query?: string, categoryId?: number): Observable<BookDto[]> {
    let params = new HttpParams();
    if (query && query.trim()) {
      params = params.set('query', query.trim());
    }
    if (categoryId) {
      params = params.set('categoryId', categoryId.toString());
    }
    return this.http.get<ApiResponse<BookDto[]>>(`${this.baseUrl}/books`, { params })
      .pipe(map(res => res.data));
  }

  getBookById(id: number): Observable<BookDto> {
    return this.http.get<ApiResponse<BookDto>>(`${this.baseUrl}/books/${id}`)
      .pipe(map(res => res.data));
  }

  createBook(dto: CreateBookDto): Observable<BookDto> {
    return this.http.post<ApiResponse<BookDto>>(`${this.baseUrl}/books`, dto)
      .pipe(map(res => res.data));
  }

  getCopies(bookId: number): Observable<BookCopyDto[]> {
    return this.http.get<ApiResponse<BookCopyDto[]>>(`${this.baseUrl}/books/${bookId}/copies`)
      .pipe(map(res => res.data));
  }

  addCopy(bookId: number, dto: AddBookCopyDto): Observable<BookCopyDto> {
    return this.http.post<ApiResponse<BookCopyDto>>(`${this.baseUrl}/books/${bookId}/copies`, dto)
      .pipe(map(res => res.data));
  }

  issueBook(dto: IssueBookDto): Observable<BookLoanDto> {
    return this.http.post<ApiResponse<BookLoanDto>>(`${this.baseUrl}/loans/issue`, dto)
      .pipe(map(res => res.data));
  }

  returnBook(loanId: number, dto?: ReturnBookDto): Observable<BookLoanDto> {
    return this.http.post<ApiResponse<BookLoanDto>>(`${this.baseUrl}/loans/${loanId}/return`, dto || {})
      .pipe(map(res => res.data));
  }

  payFine(loanId: number): Observable<BookLoanDto> {
    return this.http.post<ApiResponse<BookLoanDto>>(`${this.baseUrl}/loans/${loanId}/pay-fine`, {})
      .pipe(map(res => res.data));
  }

  getActiveLoans(): Observable<BookLoanDto[]> {
    return this.http.get<ApiResponse<BookLoanDto[]>>(`${this.baseUrl}/loans/active`)
      .pipe(map(res => res.data));
  }

  getOverdueLoans(): Observable<BookLoanDto[]> {
    return this.http.get<ApiResponse<BookLoanDto[]>>(`${this.baseUrl}/loans/overdue`)
      .pipe(map(res => res.data));
  }

  getStudentLoans(studentId: number): Observable<BookLoanDto[]> {
    return this.http.get<ApiResponse<BookLoanDto[]>>(`${this.baseUrl}/loans/student/${studentId}`)
      .pipe(map(res => res.data));
  }

  getLibraryStats(): Observable<LibraryStatsDto> {
    return this.http.get<ApiResponse<LibraryStatsDto>>(`${this.baseUrl}/stats`)
      .pipe(map(res => res.data));
  }
}
