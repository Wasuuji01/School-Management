package com.school.management.modules.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentAttendanceStatsDto {
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private long totalWorkingDays;
    private long presentDays;
    private long absentDays;
    private long lateDays;
    private long excusedDays;
    private double attendancePercentage;
    private List<StudentAttendanceDto> recentHistory;
}
