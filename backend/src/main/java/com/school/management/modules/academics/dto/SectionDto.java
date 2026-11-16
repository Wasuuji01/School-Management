package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.Section;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SectionDto {
    private Long id;
    private Long classId;
    private String className;
    private String name;
    private Integer maxCapacity;
    private Long roomId;
    private String roomNumber;
    private Long classTeacherId;
    private String classTeacherUsername;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static SectionDto fromEntity(Section s) {
        return SectionDto.builder()
                .id(s.getId())
                .classId(s.getSchoolClass() != null ? s.getSchoolClass().getId() : null)
                .className(s.getSchoolClass() != null ? s.getSchoolClass().getName() : null)
                .name(s.getName())
                .maxCapacity(s.getMaxCapacity())
                .roomId(s.getRoom() != null ? s.getRoom().getId() : null)
                .roomNumber(s.getRoom() != null ? s.getRoom().getRoomNumber() : null)
                .classTeacherId(s.getClassTeacher() != null ? s.getClassTeacher().getId() : null)
                .classTeacherUsername(s.getClassTeacher() != null ? s.getClassTeacher().getUsername() : null)
                .createdAt(s.getCreatedAt())
                .updatedAt(s.getUpdatedAt())
                .build();
    }
}
