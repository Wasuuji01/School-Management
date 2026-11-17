package com.school.management.modules.attendance.dto;

import com.school.management.modules.attendance.domain.AttendanceStatus;
import com.school.management.modules.attendance.domain.StudentAttendance;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentAttendanceDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private String rollNumber;
    private Long classId;
    private String className;
    private Long sectionId;
    private String sectionName;
    private LocalDate attendanceDate;
    private AttendanceStatus status;
    private String remarks;
    private String markedByUsername;
    private LocalDateTime markedAt;

    public static StudentAttendanceDto fromEntity(StudentAttendance sa) {
        return StudentAttendanceDto.builder()
                .id(sa.getId())
                .studentId(sa.getStudent().getId())
                .studentName(sa.getStudent().getFullName())
                .admissionNumber(sa.getStudent().getAdmissionNumber())
                .rollNumber(sa.getStudent().getRollNumber())
                .classId(sa.getSchoolClass().getId())
                .className(sa.getSchoolClass().getName())
                .sectionId(sa.getSection().getId())
                .sectionName(sa.getSection().getName())
                .attendanceDate(sa.getAttendanceDate())
                .status(sa.getStatus())
                .remarks(sa.getRemarks())
                .markedByUsername(sa.getMarkedByUsername())
                .markedAt(sa.getMarkedAt())
                .build();
    }
}
