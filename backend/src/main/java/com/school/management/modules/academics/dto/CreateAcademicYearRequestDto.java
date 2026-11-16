package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.AcademicYearStatus;
import jakarta.validation.constraints.NotBlank;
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
public class CreateAcademicYearRequestDto {

    @NotBlank(message = "Academic year name is required (e.g. 2026-2027)")
    private String name;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    private boolean isCurrent;

    @Builder.Default
    private AcademicYearStatus status = AcademicYearStatus.ACTIVE;
}
