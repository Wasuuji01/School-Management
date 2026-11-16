package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.SchoolStage;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClassDto {
    private Long id;
    private String name;
    private Integer numericGrade;
    private SchoolStage stage;
    private Integer displayOrder;
    private List<SectionDto> sections;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ClassDto fromEntity(SchoolClass c) {
        return ClassDto.builder()
                .id(c.getId())
                .name(c.getName())
                .numericGrade(c.getNumericGrade())
                .stage(c.getStage())
                .displayOrder(c.getDisplayOrder())
                .sections(c.getSections() != null
                        ? c.getSections().stream().map(SectionDto::fromEntity).collect(Collectors.toList())
                        : List.of())
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }
}
