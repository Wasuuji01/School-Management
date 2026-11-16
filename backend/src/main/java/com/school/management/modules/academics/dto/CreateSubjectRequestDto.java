package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.SubjectType;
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
public class CreateSubjectRequestDto {

    @NotBlank(message = "Subject code is required (e.g. MAT, ENG)")
    private String code;

    @NotBlank(message = "Subject name is required")
    private String name;

    @NotNull(message = "Subject type is required")
    @Builder.Default
    private SubjectType subjectType = SubjectType.THEORY;

    private boolean isElective;
}
