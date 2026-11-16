package com.school.management.modules.staff.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTeacherAllocationDto {

    @NotNull(message = "Staff ID is required")
    private Long staffId;

    @NotNull(message = "Class ID is required")
    private Long classId;

    @NotNull(message = "Section ID is required")
    private Long sectionId;

    private Long subjectId;

    private Long academicYearId;

    private boolean isClassTeacher;
}
