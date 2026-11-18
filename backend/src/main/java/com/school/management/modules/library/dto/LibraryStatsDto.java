package com.school.management.modules.library.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LibraryStatsDto {
    private long totalBooks;
    private long totalCopies;
    private long availableCopies;
    private long issuedCopies;
    private long overdueLoans;
    private BigDecimal totalFinesCollected;
}
