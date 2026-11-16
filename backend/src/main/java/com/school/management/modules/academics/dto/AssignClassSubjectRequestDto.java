package com.school.management.modules.academics.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignClassSubjectRequestDto {

    @NotNull(message = "Subject ID is required")
    private Long subjectId;

    @Builder.Default
    private boolean compulsory = true;

    @Builder.Default
    private Integer weeklyPeriods = 5;

    @Builder.Default
    private Integer credits = 100;
}
