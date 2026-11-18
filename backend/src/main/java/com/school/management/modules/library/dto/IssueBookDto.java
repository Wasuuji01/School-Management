package com.school.management.modules.library.dto;

import com.school.management.modules.library.domain.BorrowerType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IssueBookDto {

    @NotNull(message = "Book copy ID is required")
    private Long bookCopyId;

    private Long studentId;
    private Long staffId;

    @NotNull(message = "Borrower type is required")
    private BorrowerType borrowerType;

    private LocalDate issueDate;
    private LocalDate dueDate;
    private String remarks;
}
