package com.school.management.modules.teaching.dto;

import com.school.management.modules.teaching.domain.SubmissionStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HomeworkSubmissionDto {
    private Long id;
    private Long homeworkId;
    private String homeworkTitle;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private Integer rollNumber;
    private LocalDateTime submissionDate;
    private String submissionText;
    private String attachmentUrl;
    private SubmissionStatus status;
    private BigDecimal marksObtained;
    private BigDecimal maxMarks;
    private String teacherFeedback;
    private LocalDateTime evaluatedAt;
    private String evaluatedByName;
}
