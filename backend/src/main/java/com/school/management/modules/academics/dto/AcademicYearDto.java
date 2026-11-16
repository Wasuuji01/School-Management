package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.AcademicYearStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AcademicYearDto {
    private Long id;
    private String name;
    private LocalDate startDate;
    private LocalDate endDate;
    @com.fasterxml.jackson.annotation.JsonProperty("isCurrent")
    private boolean isCurrent;
    private AcademicYearStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static AcademicYearDto fromEntity(AcademicYear year) {
        return AcademicYearDto.builder()
                .id(year.getId())
                .name(year.getName())
                .startDate(year.getStartDate())
                .endDate(year.getEndDate())
                .isCurrent(year.isCurrent())
                .status(year.getStatus())
                .createdAt(year.getCreatedAt())
                .updatedAt(year.getUpdatedAt())
                .build();
    }
}
