package com.school.management.modules.examination.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentMarksDto {
    private Long id;
    private Long assessmentId;
    private String assessmentName;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private Integer rollNumber;
    private BigDecimal marksObtained;
    private BigDecimal maxMarks;
    private BigDecimal passMarks;
    private String grade;
    private boolean absent;
    private String remarks;
    private String enteredByName;
    private LocalDateTime enteredAt;
}
