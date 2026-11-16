package com.school.management.modules.academics.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.academics.dto.*;
import com.school.management.modules.academics.service.ClassSectionService;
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
@RequestMapping
@Tag(name = "Classes & Sections", description = "Manage classes Nursery–XII, sections, capacities, and class teachers")
public class ClassSectionController {

    private final ClassSectionService classSectionService;

    public ClassSectionController(ClassSectionService classSectionService) {
        this.classSectionService = classSectionService;
    }

    @GetMapping("/classes")
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('STUDENT_READ') or hasAuthority('ATTENDANCE_MARK')")
    @Operation(summary = "List Classes", description = "Get all classes ordered by standard display order")
    public ResponseEntity<ApiResponse<List<ClassDto>>> getAllClasses() {
        List<ClassDto> classes = classSectionService.getAllClasses();
        return ResponseEntity.ok(ApiResponse.success(classes));
    }

    @GetMapping("/classes/{id}")
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('STUDENT_READ')")
    @Operation(summary = "Get Class", description = "Fetch details of a class by ID including sections")
    public ResponseEntity<ApiResponse<ClassDto>> getClassById(@PathVariable Long id) {
        ClassDto schoolClass = classSectionService.getClassById(id);
        return ResponseEntity.ok(ApiResponse.success(schoolClass));
    }

    @PostMapping("/classes")
    @PreAuthorize("hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Create Class", description = "Add a new class to the school directory")
    public ResponseEntity<ApiResponse<ClassDto>> createClass(
            @Valid @RequestBody CreateClassRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        ClassDto created = classSectionService.createClass(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @GetMapping("/classes/{classId}/sections")
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('STUDENT_READ') or hasAuthority('ATTENDANCE_MARK')")
    @Operation(summary = "List Class Sections", description = "Get sections belonging to a specific class")
    public ResponseEntity<ApiResponse<List<SectionDto>>> getSectionsByClass(@PathVariable Long classId) {
        List<SectionDto> sections = classSectionService.getSectionsByClass(classId);
        return ResponseEntity.ok(ApiResponse.success(sections));
    }

    @PostMapping("/classes/{classId}/sections")
    @PreAuthorize("hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Create Section", description = "Create a new section for a class")
    public ResponseEntity<ApiResponse<SectionDto>> createSection(
            @PathVariable Long classId,
            @Valid @RequestBody CreateSectionRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        dto.setClassId(classId);
        String actor = principal != null ? principal.getUsername() : "system";
        SectionDto created = classSectionService.createSection(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @PutMapping("/sections/{sectionId}")
    @PreAuthorize("hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Update Section", description = "Update capacity, room, or class teacher for a section")
    public ResponseEntity<ApiResponse<SectionDto>> updateSection(
            @PathVariable Long sectionId,
            @Valid @RequestBody UpdateSectionRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        SectionDto updated = classSectionService.updateSection(sectionId, dto, actor);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }
}
