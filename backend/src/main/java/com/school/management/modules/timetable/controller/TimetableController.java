package com.school.management.modules.timetable.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.timetable.dto.CreateTimetableSlotDto;
import com.school.management.modules.timetable.dto.TimetableSlotDto;
import com.school.management.modules.timetable.service.TimetableService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/timetable")
@Tag(name = "Timetable Operations", description = "Weekly class schedules, conflict-checked period slot allocations, and teacher schedules")
public class TimetableController {

    private final TimetableService timetableService;

    public TimetableController(TimetableService timetableService) {
        this.timetableService = timetableService;
    }

    @GetMapping("/section/{sectionId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT')")
    @Operation(summary = "Get weekly timetable slots for a class section")
    public ResponseEntity<ApiResponse<List<TimetableSlotDto>>> getSectionTimetable(
            @PathVariable Long sectionId,
            @RequestParam(required = false) Long academicYearId) {
        List<TimetableSlotDto> slots = timetableService.getSectionTimetable(sectionId, academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Section timetable retrieved successfully", slots));
    }

    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TEACHER')")
    @Operation(summary = "Get weekly timetable slots for a teacher")
    public ResponseEntity<ApiResponse<List<TimetableSlotDto>>> getTeacherTimetable(
            @PathVariable Long teacherId,
            @RequestParam(required = false) Long academicYearId) {
        List<TimetableSlotDto> slots = timetableService.getTeacherTimetable(teacherId, academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Teacher schedule retrieved successfully", slots));
    }

    @PostMapping("/slots")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Create a timetable slot with conflict verification (section, teacher, and room)")
    public ResponseEntity<ApiResponse<TimetableSlotDto>> createSlot(
            @Valid @RequestBody CreateTimetableSlotDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        TimetableSlotDto created = timetableService.createSlot(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Timetable slot allocated successfully", created));
    }

    @DeleteMapping("/slots/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Delete a timetable slot")
    public ResponseEntity<ApiResponse<Void>> deleteSlot(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        timetableService.deleteSlot(id, actor);
        return ResponseEntity.ok(ApiResponse.success("Timetable slot deleted successfully", null));
    }
}
