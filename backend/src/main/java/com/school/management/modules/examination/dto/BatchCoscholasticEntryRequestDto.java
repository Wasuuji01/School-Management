package com.school.management.modules.examination.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchCoscholasticEntryRequestDto {

    @NotNull(message = "Exam term is required")
    private Long examTermId;

    @NotNull(message = "Activity is required")
    private Long activityId;

    @NotEmpty(message = "Grade entries cannot be empty")
    @Valid
    private List<BatchCoscholasticItemDto> gradeEntries;
}
