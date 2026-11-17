package com.school.management.modules.examination.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamClassAnalyticsDto {
    private Long examTermId;
    private String examTermName;
    private Long classId;
    private String className;
    private Integer totalStudents;
    private Integer passedStudents;
    private Integer compartmentStudents;
    private Integer failedStudents;
    private BigDecimal overallPassPercentage;
    private BigDecimal classAveragePercentage;
    private BigDecimal highestPercentage;
    private String topperStudentName;
    private List<ExamSubjectAnalyticsDto> subjectAnalytics;
}
