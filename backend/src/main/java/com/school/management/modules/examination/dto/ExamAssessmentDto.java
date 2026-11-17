package com.school.management.modules.examination.dto;

import com.school.management.modules.examination.domain.AssessmentType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamAssessmentDto {
    private Long id;
    private Long examTermId;
    private String examTermName;
    private Long classId;
    private String className;
    private Long subjectId;
    private String subjectCode;
    private String subjectName;
    private String assessmentName;
    private AssessmentType assessmentType;
    private BigDecimal maxMarks;
    private BigDecimal passMarks;
    private BigDecimal weightagePercentage;
    private LocalDate examDate;
    private Long roomId;
    private String roomNumber;
}
