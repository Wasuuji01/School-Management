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
public class BatchMarksEntryRequestDto {

    @NotNull(message = "Assessment ID is required")
    private Long assessmentId;

    @NotEmpty(message = "Marks entries cannot be empty")
    @Valid
    private List<BatchMarksEntryItemDto> marksEntries;
}
