package com.school.management.modules.examination.dto;

import com.school.management.modules.examination.domain.ResultStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentReportCardDto {
    private Long id;
    private Long examTermId;
    private String examTermName;
    private String examTermCode;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private Integer rollNumber;
    private Long classId;
    private String className;
    private Long sectionId;
    private String sectionName;
    private BigDecimal totalMarksObtained;
    private BigDecimal maxPossibleMarks;
    private BigDecimal percentage;
    private String overallGrade;
    private BigDecimal cgpa;
    private Integer classRank;
    private Integer attendanceDaysPresent;
    private Integer totalWorkingDays;
    private String classTeacherRemarks;
    private ResultStatus resultStatus;
    private boolean published;
    private LocalDateTime publishedAt;
}
