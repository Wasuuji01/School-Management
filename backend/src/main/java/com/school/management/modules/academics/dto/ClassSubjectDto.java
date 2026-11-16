package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.ClassSubject;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClassSubjectDto {
    private Long id;
    private Long classId;
    private String className;
    private Long subjectId;
    private String subjectCode;
    private String subjectName;
    private String subjectType;
    private boolean isCompulsory;
    private Integer weeklyPeriods;
    private Integer credits;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ClassSubjectDto fromEntity(ClassSubject cs) {
        return ClassSubjectDto.builder()
                .id(cs.getId())
                .classId(cs.getSchoolClass() != null ? cs.getSchoolClass().getId() : null)
                .className(cs.getSchoolClass() != null ? cs.getSchoolClass().getName() : null)
                .subjectId(cs.getSubject() != null ? cs.getSubject().getId() : null)
                .subjectCode(cs.getSubject() != null ? cs.getSubject().getCode() : null)
                .subjectName(cs.getSubject() != null ? cs.getSubject().getName() : null)
                .subjectType(cs.getSubject() != null ? cs.getSubject().getSubjectType().name() : null)
                .isCompulsory(cs.isCompulsory())
                .weeklyPeriods(cs.getWeeklyPeriods())
                .credits(cs.getCredits())
                .createdAt(cs.getCreatedAt())
                .updatedAt(cs.getUpdatedAt())
                .build();
    }
}
