package com.school.management.modules.teaching.dto;

import com.school.management.modules.teaching.domain.HomeworkStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HomeworkDto {
    private Long id;
    private Long classId;
    private String className;
    private Long sectionId;
    private String sectionName;
    private Long subjectId;
    private String subjectName;
    private String subjectCode;
    private Long teacherId;
    private String teacherName;
    private String title;
    private String description;
    private String attachmentUrl;
    private LocalDate assignedDate;
    private LocalDate dueDate;
    private BigDecimal maxMarks;
    private HomeworkStatus status;
    private Integer submissionCount;
    private LocalDateTime createdAt;
}
