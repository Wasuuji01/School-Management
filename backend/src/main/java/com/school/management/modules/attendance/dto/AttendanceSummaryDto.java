package com.school.management.modules.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceSummaryDto {
    private Long sectionId;
    private String sectionName;
    private String className;
    private LocalDate attendanceDate;
    private int totalStudents;
    private int presentCount;
    private int absentCount;
    private int lateCount;
    private int halfDayCount;
    private int excusedCount;
    private double attendancePercentage;
}
