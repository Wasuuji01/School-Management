package com.school.management.modules.examination.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchCoscholasticItemDto {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotBlank(message = "Grade is required")
    private String grade;

    private String remarks;
}
