package com.school.management.modules.library.dto;

import com.school.management.modules.library.domain.BookCondition;
import com.school.management.modules.library.domain.BookCopyStatus;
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
public class BookCopyDto {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private String bookAuthor;
    private String accessionNumber;
    private BookCondition condition;
    private BookCopyStatus status;
    private LocalDate purchaseDate;
    private BigDecimal price;
}
