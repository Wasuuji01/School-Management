package com.school.management.modules.library.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.library.dto.*;
import com.school.management.modules.library.service.LibraryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/library")
@RequiredArgsConstructor
@Tag(name = "Library Management", description = "Endpoints for book catalog, accession copies, and circulation desk")
public class LibraryController {

    private final LibraryService libraryService;

    @GetMapping("/categories")
    @Operation(summary = "Get all book categories")
    public ResponseEntity<ApiResponse<List<BookCategoryDto>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(libraryService.getAllCategories()));
    }

    @GetMapping("/books")
    @Operation(summary = "Search books by title, author, ISBN or category")
    public ResponseEntity<ApiResponse<List<BookDto>>> searchBooks(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId
    ) {
        return ResponseEntity.ok(ApiResponse.success(libraryService.searchBooks(query, categoryId)));
    }

    @GetMapping("/books/{id}")
    @Operation(summary = "Get book particulars by ID")
    public ResponseEntity<ApiResponse<BookDto>> getBookById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(libraryService.getBookById(id)));
    }

    @PostMapping("/books")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'LIBRARIAN')")
    @Operation(summary = "Add a new book title to the catalog")
    public ResponseEntity<ApiResponse<BookDto>> createBook(@Valid @RequestBody CreateBookDto dto) {
        BookDto created = libraryService.createBook(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @GetMapping("/books/{id}/copies")
    @Operation(summary = "Get accession copies for a book title")
    public ResponseEntity<ApiResponse<List<BookCopyDto>>> getCopies(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(libraryService.getCopiesByBookId(id)));
    }

    @PostMapping("/books/{id}/copies")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'LIBRARIAN')")
    @Operation(summary = "Add a new copy with barcode/accession number")
    public ResponseEntity<ApiResponse<BookCopyDto>> addCopy(
            @PathVariable Long id,
            @Valid @RequestBody AddBookCopyDto dto
    ) {
        BookCopyDto created = libraryService.addCopy(id, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @PostMapping("/loans/issue")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'LIBRARIAN')")
    @Operation(summary = "Issue a book copy to a student or staff member")
    public ResponseEntity<ApiResponse<BookLoanDto>> issueBook(
            @Valid @RequestBody IssueBookDto dto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        String username = userDetails != null ? userDetails.getUsername() : "system";
        BookLoanDto loan = libraryService.issueBook(dto, username);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(loan));
    }

    @PostMapping("/loans/{id}/return")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'LIBRARIAN')")
    @Operation(summary = "Process return of a book copy and calculate fines")
    public ResponseEntity<ApiResponse<BookLoanDto>> returnBook(
            @PathVariable Long id,
            @RequestBody(required = false) ReturnBookDto dto
    ) {
        return ResponseEntity.ok(ApiResponse.success(libraryService.returnBook(id, dto)));
    }

    @PostMapping("/loans/{id}/pay-fine")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'LIBRARIAN')")
    @Operation(summary = "Mark overdue fine as paid")
    public ResponseEntity<ApiResponse<BookLoanDto>> payFine(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(libraryService.payFine(id)));
    }

    @GetMapping("/loans/active")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'LIBRARIAN')")
    @Operation(summary = "Get list of active book loans")
    public ResponseEntity<ApiResponse<List<BookLoanDto>>> getActiveLoans() {
        return ResponseEntity.ok(ApiResponse.success(libraryService.getActiveLoans()));
    }

    @GetMapping("/loans/overdue")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'LIBRARIAN')")
    @Operation(summary = "Get list of overdue book loans with calculated fines")
    public ResponseEntity<ApiResponse<List<BookLoanDto>>> getOverdueLoans() {
        return ResponseEntity.ok(ApiResponse.success(libraryService.getOverdueLoans()));
    }

    @GetMapping("/loans/student/{studentId}")
    @Operation(summary = "Get loan history for a student")
    public ResponseEntity<ApiResponse<List<BookLoanDto>>> getStudentLoans(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(libraryService.getStudentLoans(studentId)));
    }

    @GetMapping("/stats")
    @Operation(summary = "Get library catalog and circulation statistics")
    public ResponseEntity<ApiResponse<LibraryStatsDto>> getStats() {
        return ResponseEntity.ok(ApiResponse.success(libraryService.getLibraryStats()));
    }
}
