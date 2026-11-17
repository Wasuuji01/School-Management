package com.school.management.modules.examination.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamSubjectAnalyticsDto {
    private Long subjectId;
    private String subjectCode;
    private String subjectName;
    private BigDecimal averageMarks;
    private BigDecimal maxMarks;
    private BigDecimal highestMarks;
    private BigDecimal lowestMarks;
    private BigDecimal passPercentage;
    private Integer totalStudents;
}
