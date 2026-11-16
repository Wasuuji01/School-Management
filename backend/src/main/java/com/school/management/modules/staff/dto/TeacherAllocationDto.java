package com.school.management.modules.staff.dto;

import com.school.management.modules.staff.domain.TeacherAllocation;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TeacherAllocationDto {
    private Long id;
    private Long staffId;
    private String staffName;
    private String employeeCode;
    private Long classId;
    private String className;
    private Long sectionId;
    private String sectionName;
    private Long subjectId;
    private String subjectName;
    private String subjectCode;
    private Long academicYearId;
    private String academicYearName;
    private boolean isClassTeacher;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static TeacherAllocationDto fromEntity(TeacherAllocation ta) {
        return TeacherAllocationDto.builder()
                .id(ta.getId())
                .staffId(ta.getStaff() != null ? ta.getStaff().getId() : null)
                .staffName(ta.getStaff() != null ? ta.getStaff().getFullName() : null)
                .employeeCode(ta.getStaff() != null ? ta.getStaff().getEmployeeCode() : null)
                .classId(ta.getSchoolClass() != null ? ta.getSchoolClass().getId() : null)
                .className(ta.getSchoolClass() != null ? ta.getSchoolClass().getName() : null)
                .sectionId(ta.getSection() != null ? ta.getSection().getId() : null)
                .sectionName(ta.getSection() != null ? ta.getSection().getName() : null)
                .subjectId(ta.getSubject() != null ? ta.getSubject().getId() : null)
                .subjectName(ta.getSubject() != null ? ta.getSubject().getName() : null)
                .subjectCode(ta.getSubject() != null ? ta.getSubject().getCode() : null)
                .academicYearId(ta.getAcademicYear() != null ? ta.getAcademicYear().getId() : null)
                .academicYearName(ta.getAcademicYear() != null ? ta.getAcademicYear().getName() : null)
                .isClassTeacher(ta.isClassTeacher())
                .createdAt(ta.getCreatedAt())
                .updatedAt(ta.getUpdatedAt())
                .build();
    }
}
