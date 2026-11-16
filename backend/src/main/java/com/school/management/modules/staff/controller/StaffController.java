package com.school.management.modules.staff.controller;

import com.school.management.common.pagination.PaginationUtils;
import com.school.management.common.response.ApiResponse;
import com.school.management.common.response.PagedResponse;
import com.school.management.modules.staff.domain.Department;
import com.school.management.modules.staff.domain.StaffStatus;
import com.school.management.modules.staff.dto.*;
import com.school.management.modules.staff.service.StaffService;
import com.school.management.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/staff")
@Tag(name = "Staff Administration", description = "Faculty directory, administrative employee management, and teacher class allocations")
public class StaffController {

    private final StaffService staffService;

    public StaffController(StaffService staffService) {
        this.staffService = staffService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('STAFF_READ')")
    @Operation(summary = "Search Staff", description = "Paginated employee directory filtered by department, status, or keyword")
    public ResponseEntity<ApiResponse<PagedResponse<StaffDto>>> searchStaff(
            @RequestParam(required = false) Department department,
            @RequestParam(required = false) StaffStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "25") Integer size,
            @RequestParam(defaultValue = "employeeCode") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDirection
    ) {
        Pageable pageable = PaginationUtils.createPageable(page, size, sortBy, sortDirection);
        PagedResponse<StaffDto> staff = staffService.searchStaff(department, status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(staff));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_READ')")
    @Operation(summary = "Get Staff Member", description = "Fetch employee details by ID")
    public ResponseEntity<ApiResponse<StaffDto>> getStaffById(@PathVariable Long id) {
        StaffDto staff = staffService.getStaffById(id);
        return ResponseEntity.ok(ApiResponse.success(staff));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('STAFF_WRITE')")
    @Operation(summary = "Onboard Staff Member", description = "Register a new faculty or administrative employee")
    public ResponseEntity<ApiResponse<StaffDto>> createStaff(
            @Valid @RequestBody CreateStaffRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        StaffDto created = staffService.createStaff(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Staff member onboarded successfully", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_WRITE')")
    @Operation(summary = "Update Staff Member", description = "Update employee details, designation, or department")
    public ResponseEntity<ApiResponse<StaffDto>> updateStaff(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStaffRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        StaffDto updated = staffService.updateStaff(id, dto, actor);
        return ResponseEntity.ok(ApiResponse.success("Staff updated successfully", updated));
    }

    @GetMapping("/{id}/allocations")
    @PreAuthorize("hasAuthority('STAFF_READ') or hasAuthority('TEACHER_ASSIGN')")
    @Operation(summary = "Get Teacher Allocations", description = "List classes and subjects assigned to this faculty member")
    public ResponseEntity<ApiResponse<List<TeacherAllocationDto>>> getTeacherAllocations(@PathVariable Long id) {
        List<TeacherAllocationDto> allocations = staffService.getTeacherAllocations(id);
        return ResponseEntity.ok(ApiResponse.success(allocations));
    }

    @PostMapping("/allocations")
    @PreAuthorize("hasAuthority('TEACHER_ASSIGN')")
    @Operation(summary = "Assign Teacher to Class/Subject", description = "Map a faculty member to teach a subject or serve as class teacher")
    public ResponseEntity<ApiResponse<TeacherAllocationDto>> allocateTeacher(
            @Valid @RequestBody CreateTeacherAllocationDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        TeacherAllocationDto allocation = staffService.allocateTeacher(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Teacher allocated successfully", allocation));
    }
}
