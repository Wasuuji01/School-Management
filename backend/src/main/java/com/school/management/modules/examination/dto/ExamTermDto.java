package com.school.management.modules.examination.dto;

import com.school.management.modules.examination.domain.ExamTermStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamTermDto {
    private Long id;
    private Long academicYearId;
    private String academicYearName;
    private String name;
    private String code;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal weightagePercentage;
    private ExamTermStatus status;
    private String description;
    private LocalDateTime createdAt;
}
