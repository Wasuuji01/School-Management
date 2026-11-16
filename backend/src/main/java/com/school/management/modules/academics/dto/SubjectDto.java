package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.Subject;
import com.school.management.modules.academics.domain.SubjectType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubjectDto {
    private Long id;
    private String code;
    private String name;
    private SubjectType subjectType;
    private boolean isElective;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static SubjectDto fromEntity(Subject s) {
        return SubjectDto.builder()
                .id(s.getId())
                .code(s.getCode())
                .name(s.getName())
                .subjectType(s.getSubjectType())
                .isElective(s.isElective())
                .createdAt(s.getCreatedAt())
                .updatedAt(s.getUpdatedAt())
                .build();
    }
}
