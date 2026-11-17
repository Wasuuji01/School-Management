package com.school.management.modules.examination.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentCoscholasticGradeDto {
    private Long id;
    private Long examTermId;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private Long activityId;
    private String activityName;
    private String activityCode;
    private String grade;
    private String remarks;
}
