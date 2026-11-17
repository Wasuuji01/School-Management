package com.school.management.modules.attendance.dto;

import com.school.management.modules.attendance.domain.StaffAttendance;
import com.school.management.modules.attendance.domain.StaffAttendanceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StaffAttendanceDto {
    private Long id;
    private Long staffId;
    private String staffName;
    private String employeeCode;
    private String department;
    private String designation;
    private LocalDate attendanceDate;
    private StaffAttendanceStatus status;
    private LocalTime checkInTime;
    private LocalTime checkOutTime;
    private String remarks;
    private String markedByUsername;

    public static StaffAttendanceDto fromEntity(StaffAttendance sa) {
        return StaffAttendanceDto.builder()
                .id(sa.getId())
                .staffId(sa.getStaff().getId())
                .staffName(sa.getStaff().getFullName())
                .employeeCode(sa.getStaff().getEmployeeCode())
                .department(sa.getStaff().getDepartment().name())
                .designation(sa.getStaff().getDesignation())
                .attendanceDate(sa.getAttendanceDate())
                .status(sa.getStatus())
                .checkInTime(sa.getCheckInTime())
                .checkOutTime(sa.getCheckOutTime())
                .remarks(sa.getRemarks())
                .markedByUsername(sa.getMarkedByUsername())
                .build();
    }
}
