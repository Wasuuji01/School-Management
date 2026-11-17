package com.school.management.modules.examination.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchMarksEntryItemDto {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    private BigDecimal marksObtained;

    @Builder.Default
    private boolean absent = false;

    private String remarks;
}
