package com.school.management.modules.examination.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateExamTermDto {

    @NotNull(message = "Academic year is required")
    private Long academicYearId;

    @NotBlank(message = "Term name is required")
    private String name;

    @NotBlank(message = "Term code is required")
    private String code;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @DecimalMin(value = "1.0", message = "Weightage must be at least 1%")
    @DecimalMax(value = "100.0", message = "Weightage cannot exceed 100%")
    @Builder.Default
    private BigDecimal weightagePercentage = new BigDecimal("100.00");

    private String description;
}
