package com.school.management.modules.library.dto;

import com.school.management.modules.library.domain.BookCondition;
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
public class ReturnBookDto {
    private LocalDate returnDate;
    private BigDecimal fineAmount;
    private Boolean finePaid;
    private BookCondition bookCondition;
    private String remarks;
}
