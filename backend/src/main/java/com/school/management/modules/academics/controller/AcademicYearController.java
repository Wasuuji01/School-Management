package com.school.management.modules.academics.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.academics.dto.AcademicYearDto;
import com.school.management.modules.academics.dto.CreateAcademicYearRequestDto;
import com.school.management.modules.academics.service.AcademicYearService;
import com.school.management.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/academic-years")
@Tag(name = "Academic Years", description = "Manage school academic cycles, terms, and session activation")
public class AcademicYearController {

    private final AcademicYearService academicYearService;

    public AcademicYearController(AcademicYearService academicYearService) {
        this.academicYearService = academicYearService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('SCHOOL_CONFIG') or hasAuthority('CLASS_MANAGE') or hasAuthority('STUDENT_READ')")
    @Operation(summary = "List Academic Years", description = "Get all configured academic sessions")
    public ResponseEntity<ApiResponse<List<AcademicYearDto>>> getAllAcademicYears() {
        List<AcademicYearDto> years = academicYearService.getAllAcademicYears();
        return ResponseEntity.ok(ApiResponse.success(years));
    }

    @GetMapping("/current")
    @Operation(summary = "Get Current Academic Year", description = "Fetch the active institutional session")
    public ResponseEntity<ApiResponse<AcademicYearDto>> getCurrentAcademicYear() {
        AcademicYearDto current = academicYearService.getCurrentAcademicYear();
        return ResponseEntity.ok(ApiResponse.success(current));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SCHOOL_CONFIG') or hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Get Academic Year", description = "Fetch details of an academic year by ID")
    public ResponseEntity<ApiResponse<AcademicYearDto>> getAcademicYearById(@PathVariable Long id) {
        AcademicYearDto year = academicYearService.getAcademicYearById(id);
        return ResponseEntity.ok(ApiResponse.success(year));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('SCHOOL_CONFIG')")
    @Operation(summary = "Create Academic Year", description = "Define a new academic cycle with start and end dates")
    public ResponseEntity<ApiResponse<AcademicYearDto>> createAcademicYear(
            @Valid @RequestBody CreateAcademicYearRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        AcademicYearDto created = academicYearService.createAcademicYear(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @PostMapping("/{id}/activate")
    @PreAuthorize("hasAuthority('SCHOOL_CONFIG')")
    @Operation(summary = "Activate Academic Year", description = "Set the given session as the current active academic year")
    public ResponseEntity<ApiResponse<AcademicYearDto>> activateAcademicYear(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        AcademicYearDto activated = academicYearService.setCurrentAcademicYear(id, actor);
        return ResponseEntity.ok(ApiResponse.success("Academic year activated successfully", activated));
    }
}
