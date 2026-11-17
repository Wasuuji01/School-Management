package com.school.management.modules.examination.dto;

import com.school.management.modules.examination.domain.AssessmentType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateExamAssessmentDto {

    @NotNull(message = "Exam term is required")
    private Long examTermId;

    @NotNull(message = "Class is required")
    private Long classId;

    @NotNull(message = "Subject is required")
    private Long subjectId;

    @NotBlank(message = "Assessment name is required")
    private String assessmentName;

    @NotNull(message = "Assessment type is required")
    @Builder.Default
    private AssessmentType assessmentType = AssessmentType.THEORY;

    @NotNull(message = "Maximum marks is required")
    @DecimalMin(value = "1.00", message = "Max marks must be greater than 0")
    private BigDecimal maxMarks;

    @NotNull(message = "Pass marks is required")
    @DecimalMin(value = "0.00", message = "Pass marks cannot be negative")
    private BigDecimal passMarks;

    @Builder.Default
    private BigDecimal weightagePercentage = new BigDecimal("100.00");

    private LocalDate examDate;
    private Long roomId;
}
