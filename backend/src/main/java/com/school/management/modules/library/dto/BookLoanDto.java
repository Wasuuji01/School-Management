package com.school.management.modules.library.dto;

import com.school.management.modules.library.domain.BorrowerType;
import com.school.management.modules.library.domain.LoanStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookLoanDto {
    private Long id;
    private Long bookCopyId;
    private String accessionNumber;
    private Long bookId;
    private String bookTitle;
    private String bookAuthor;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private Long staffId;
    private String staffName;
    private BorrowerType borrowerType;
    private LocalDate issueDate;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private LoanStatus status;
    private BigDecimal fineAmount;
    private Boolean finePaid;
    private String remarks;
    private String issuedByName;
}
