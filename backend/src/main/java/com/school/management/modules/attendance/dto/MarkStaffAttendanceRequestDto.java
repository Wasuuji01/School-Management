package com.school.management.modules.attendance.dto;

import com.school.management.modules.attendance.domain.StaffAttendanceStatus;
import jakarta.validation.constraints.NotNull;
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
public class MarkStaffAttendanceRequestDto {

    @NotNull(message = "Staff ID is required")
    private Long staffId;

    @NotNull(message = "Attendance date is required")
    private LocalDate attendanceDate;

    @NotNull(message = "Attendance status is required")
    private StaffAttendanceStatus status;

    private LocalTime checkInTime;

    private LocalTime checkOutTime;

    private String remarks;
}
