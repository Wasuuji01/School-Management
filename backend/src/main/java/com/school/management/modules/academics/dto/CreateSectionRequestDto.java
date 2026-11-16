package com.school.management.modules.academics.dto;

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
public class CreateSectionRequestDto {

    @NotNull(message = "Class ID is required")
    private Long classId;

    @NotBlank(message = "Section name is required (e.g. A, B, C)")
    private String name;

    @Builder.Default
    private Integer maxCapacity = 40;

    private Long roomId;

    private Long classTeacherId;
}
