package com.school.management.modules.attendance.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.attendance.dto.*;
import com.school.management.modules.attendance.service.AttendanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/attendance")
@Tag(name = "Attendance Operations", description = "Student and staff daily attendance registers, bulk marking, and attendance statistics")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping("/students")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TEACHER')")
    @Operation(summary = "Bulk mark student attendance for a section and date")
    public ResponseEntity<ApiResponse<AttendanceSummaryDto>> markStudentAttendance(
            @Valid @RequestBody MarkStudentAttendanceRequestDto req,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        AttendanceSummaryDto summary = attendanceService.markStudentAttendance(req, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Attendance marked successfully for " + summary.getTotalStudents() + " students", summary));
    }

    @GetMapping("/students")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TEACHER', 'PARENT', 'STUDENT')")
    @Operation(summary = "Get student attendance list for a section on a specific date")
    public ResponseEntity<ApiResponse<List<StudentAttendanceDto>>> getSectionAttendance(
            @RequestParam Long sectionId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<StudentAttendanceDto> list = attendanceService.getSectionAttendance(sectionId, targetDate);
        return ResponseEntity.ok(ApiResponse.success("Section attendance retrieved successfully", list));
    }

    @GetMapping("/students/summary")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TEACHER')")
    @Operation(summary = "Get section daily attendance statistics and percentage")
    public ResponseEntity<ApiResponse<AttendanceSummaryDto>> getSectionSummary(
            @RequestParam Long sectionId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        AttendanceSummaryDto summary = attendanceService.getSectionSummary(sectionId, targetDate);
        return ResponseEntity.ok(ApiResponse.success("Attendance summary retrieved successfully", summary));
    }

    @GetMapping("/students/{studentId}/stats")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TEACHER', 'PARENT', 'STUDENT')")
    @Operation(summary = "Get individual student attendance percentage and recent log")
    public ResponseEntity<ApiResponse<StudentAttendanceStatsDto>> getStudentStats(@PathVariable Long studentId) {
        StudentAttendanceStatsDto stats = attendanceService.getStudentStats(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student attendance statistics retrieved successfully", stats));
    }

    @PostMapping("/staff")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Mark or update staff attendance")
    public ResponseEntity<ApiResponse<StaffAttendanceDto>> markStaffAttendance(
            @Valid @RequestBody MarkStaffAttendanceRequestDto req,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        StaffAttendanceDto dto = attendanceService.markStaffAttendance(req, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Staff attendance recorded successfully", dto));
    }

    @GetMapping("/staff")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Get daily staff attendance register")
    public ResponseEntity<ApiResponse<List<StaffAttendanceDto>>> getStaffAttendance(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<StaffAttendanceDto> list = attendanceService.getStaffAttendance(targetDate);
        return ResponseEntity.ok(ApiResponse.success("Staff daily attendance retrieved successfully", list));
    }
}
