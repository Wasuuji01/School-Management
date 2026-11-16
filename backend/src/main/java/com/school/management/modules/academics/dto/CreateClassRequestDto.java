package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.SchoolStage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateClassRequestDto {

    @NotBlank(message = "Class name is required (e.g. Class I)")
    private String name;

    @NotNull(message = "Numeric grade is required (0 for Pre-Primary, 1-12)")
    private Integer numericGrade;

    @NotNull(message = "School stage is required")
    private SchoolStage stage;

    @Builder.Default
    private Integer displayOrder = 0;
}
