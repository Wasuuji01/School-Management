package com.school.management.modules.examination.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubjectMarksheetItemDto {
    private Long subjectId;
    private String subjectCode;
    private String subjectName;
    private BigDecimal theoryMarksObtained;
    private BigDecimal theoryMaxMarks;
    private BigDecimal internalMarksObtained;
    private BigDecimal internalMaxMarks;
    private BigDecimal totalMarksObtained;
    private BigDecimal totalMaxMarks;
    private String grade;
    private BigDecimal gradePoint;
    private boolean passed;
}
