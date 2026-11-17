package com.school.management.modules.communication.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.communication.dto.AcademicEventDto;
import com.school.management.modules.communication.dto.CreateAcademicEventDto;
import com.school.management.modules.communication.service.AcademicEventService;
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
@RequestMapping("/api/v1/calendar")
@Tag(name = "Academic Calendar & Events", description = "School events, holidays, examinations, and term schedules")
public class CalendarController {

    private final AcademicEventService eventService;

    public CalendarController(AcademicEventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping("/events")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT', 'ACCOUNTANT', 'RECEPTIONIST')")
    @Operation(summary = "Get all calendar events for academic year")
    public ResponseEntity<ApiResponse<List<AcademicEventDto>>> getEvents(
            @RequestParam Long academicYearId) {
        List<AcademicEventDto> list = eventService.getEventsByAcademicYear(academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Calendar events retrieved successfully", list));
    }

    @GetMapping("/events/range")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT')")
    @Operation(summary = "Get calendar events within a date range")
    public ResponseEntity<ApiResponse<List<AcademicEventDto>>> getEventsInRange(
            @RequestParam Long academicYearId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<AcademicEventDto> list = eventService.getEventsInMonth(academicYearId, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Calendar events retrieved successfully", list));
    }

    @GetMapping("/holidays")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT')")
    @Operation(summary = "Get official school holidays")
    public ResponseEntity<ApiResponse<List<AcademicEventDto>>> getHolidays(
            @RequestParam Long academicYearId) {
        List<AcademicEventDto> list = eventService.getHolidays(academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Holidays retrieved successfully", list));
    }

    @PostMapping("/events")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL') or hasAuthority('CALENDAR_MANAGE')")
    @Operation(summary = "Create an academic calendar event")
    public ResponseEntity<ApiResponse<AcademicEventDto>> createEvent(
            @Valid @RequestBody CreateAcademicEventDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        AcademicEventDto created = eventService.createEvent(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Event created successfully", created));
    }

    @DeleteMapping("/events/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL') or hasAuthority('CALENDAR_MANAGE')")
    @Operation(summary = "Delete an academic calendar event")
    public ResponseEntity<ApiResponse<Void>> deleteEvent(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        eventService.deleteEvent(id, actor);
        return ResponseEntity.ok(ApiResponse.success("Event deleted successfully", null));
    }
}
