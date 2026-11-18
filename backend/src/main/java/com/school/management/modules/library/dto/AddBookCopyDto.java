package com.school.management.modules.library.dto;

import com.school.management.modules.library.domain.BookCondition;
import jakarta.validation.constraints.NotBlank;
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
public class AddBookCopyDto {

    @NotBlank(message = "Accession number is required")
    private String accessionNumber;

    private BookCondition condition;
    private LocalDate purchaseDate;
    private BigDecimal price;
}
