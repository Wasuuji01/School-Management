package com.school.management.modules.academics.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.academics.dto.*;
import com.school.management.modules.academics.service.SubjectService;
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
@Tag(name = "Subjects & Curriculum", description = "CBSE subjects catalog and class curriculum mapping")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @GetMapping("/subjects")
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('STUDENT_READ') or hasAuthority('EXAM_MARKS_ENTER')")
    @Operation(summary = "List Subjects", description = "Get all CBSE subject catalog definitions")
    public ResponseEntity<ApiResponse<List<SubjectDto>>> getAllSubjects() {
        List<SubjectDto> subjects = subjectService.getAllSubjects();
        return ResponseEntity.ok(ApiResponse.success(subjects));
    }

    @GetMapping("/subjects/{id}")
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('STUDENT_READ')")
    @Operation(summary = "Get Subject", description = "Fetch subject details by ID")
    public ResponseEntity<ApiResponse<SubjectDto>> getSubjectById(@PathVariable Long id) {
        SubjectDto subject = subjectService.getSubjectById(id);
        return ResponseEntity.ok(ApiResponse.success(subject));
    }

    @PostMapping("/subjects")
    @PreAuthorize("hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Create Subject", description = "Add a new subject definition to the catalog")
    public ResponseEntity<ApiResponse<SubjectDto>> createSubject(
            @Valid @RequestBody CreateSubjectRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        SubjectDto created = subjectService.createSubject(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @GetMapping("/classes/{classId}/subjects")
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('STUDENT_READ') or hasAuthority('EXAM_MARKS_ENTER')")
    @Operation(summary = "List Class Curriculum Subjects", description = "Get subjects mapped to a specific class")
    public ResponseEntity<ApiResponse<List<ClassSubjectDto>>> getClassSubjects(@PathVariable Long classId) {
        List<ClassSubjectDto> classSubjects = subjectService.getClassSubjects(classId);
        return ResponseEntity.ok(ApiResponse.success(classSubjects));
    }

    @PostMapping("/classes/{classId}/subjects")
    @PreAuthorize("hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Assign Subject to Class", description = "Map a subject to a class curriculum")
    public ResponseEntity<ApiResponse<ClassSubjectDto>> assignSubjectToClass(
            @PathVariable Long classId,
            @Valid @RequestBody AssignClassSubjectRequestDto dto
    ) {
        ClassSubjectDto assigned = subjectService.assignSubjectToClass(classId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(assigned));
    }

    @DeleteMapping("/classes/{classId}/subjects/{subjectId}")
    @PreAuthorize("hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Remove Subject from Class", description = "Remove a subject mapping from a class curriculum")
    public ResponseEntity<ApiResponse<Void>> removeSubjectFromClass(
            @PathVariable Long classId,
            @PathVariable Long subjectId
    ) {
        subjectService.removeSubjectFromClass(classId, subjectId);
        return ResponseEntity.ok(ApiResponse.success("Subject removed from class successfully", null));
    }
}
