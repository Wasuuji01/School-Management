package com.school.management.modules.teaching.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.teaching.dto.*;
import com.school.management.modules.teaching.service.HomeworkService;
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
@RequestMapping("/api/v1/homework")
@Tag(name = "Teaching & Homework Operations", description = "Teacher assignment creation, student submissions, and feedback grading")
public class HomeworkController {

    private final HomeworkService homeworkService;

    public HomeworkController(HomeworkService homeworkService) {
        this.homeworkService = homeworkService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT') or hasAuthority('HOMEWORK_CREATE')")
    @Operation(summary = "Get homework for class and section")
    public ResponseEntity<ApiResponse<List<HomeworkDto>>> getHomework(
            @RequestParam Long classId,
            @RequestParam(required = false) Long sectionId) {
        List<HomeworkDto> list = homeworkService.getHomeworkForClassSection(classId, sectionId);
        return ResponseEntity.ok(ApiResponse.success("Homework retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT')")
    @Operation(summary = "Get homework details")
    public ResponseEntity<ApiResponse<HomeworkDto>> getHomeworkById(@PathVariable Long id) {
        HomeworkDto hw = homeworkService.getHomeworkById(id);
        return ResponseEntity.ok(ApiResponse.success("Homework retrieved successfully", hw));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('HOMEWORK_CREATE')")
    @Operation(summary = "Create homework assignment")
    public ResponseEntity<ApiResponse<HomeworkDto>> createHomework(
            @Valid @RequestBody CreateHomeworkDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        HomeworkDto created = homeworkService.createHomework(dto, null, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Homework created successfully", created));
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasAnyRole('STUDENT', 'SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Submit homework by student")
    public ResponseEntity<ApiResponse<HomeworkSubmissionDto>> submitHomework(
            @PathVariable Long id,
            @Valid @RequestBody SubmitHomeworkDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        HomeworkSubmissionDto sub = homeworkService.submitHomework(id, dto, actor);
        return ResponseEntity.ok(ApiResponse.success("Homework submitted successfully", sub));
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('HOMEWORK_CREATE')")
    @Operation(summary = "Get student submissions for homework assignment")
    public ResponseEntity<ApiResponse<List<HomeworkSubmissionDto>>> getSubmissions(@PathVariable Long id) {
        List<HomeworkSubmissionDto> list = homeworkService.getSubmissionsForHomework(id);
        return ResponseEntity.ok(ApiResponse.success("Submissions retrieved successfully", list));
    }

    @PostMapping("/submissions/{submissionId}/evaluate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('HOMEWORK_CREATE')")
    @Operation(summary = "Evaluate homework submission and provide teacher feedback")
    public ResponseEntity<ApiResponse<HomeworkSubmissionDto>> evaluateSubmission(
            @PathVariable Long submissionId,
            @Valid @RequestBody EvaluateSubmissionDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        HomeworkSubmissionDto evaluated = homeworkService.evaluateSubmission(submissionId, dto, null, actor);
        return ResponseEntity.ok(ApiResponse.success("Submission evaluated successfully", evaluated));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT')")
    @Operation(summary = "Get submission history for student")
    public ResponseEntity<ApiResponse<List<HomeworkSubmissionDto>>> getStudentSubmissions(@PathVariable Long studentId) {
        List<HomeworkSubmissionDto> list = homeworkService.getStudentSubmissions(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student submissions retrieved successfully", list));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER')")
    @Operation(summary = "Get homework statistics overview")
    public ResponseEntity<ApiResponse<HomeworkStatsDto>> getHomeworkStats() {
        HomeworkStatsDto stats = homeworkService.getHomeworkStats();
        return ResponseEntity.ok(ApiResponse.success("Homework stats retrieved successfully", stats));
    }
}
