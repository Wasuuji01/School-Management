package com.school.management.modules.examination.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.examination.domain.ExamTermStatus;
import com.school.management.modules.examination.dto.*;
import com.school.management.modules.examination.service.ExaminationService;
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
@RequestMapping("/api/v1/exams")
@Tag(name = "Examinations & CBSE Report Cards", description = "Exam terms, assessment papers, batch marks entry, co-scholastic grades, and CBSE report cards")
public class ExaminationController {

    private final ExaminationService examinationService;

    public ExaminationController(ExaminationService examinationService) {
        this.examinationService = examinationService;
    }

    // =========================================================================
    // 1. TERMS
    // =========================================================================

    @GetMapping("/terms")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT') or hasAuthority('EXAM_SETUP')")
    @Operation(summary = "Get exam terms by academic year")
    public ResponseEntity<ApiResponse<List<ExamTermDto>>> getTerms(@RequestParam Long academicYearId) {
        List<ExamTermDto> terms = examinationService.getTermsByAcademicYear(academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Exam terms retrieved successfully", terms));
    }

    @GetMapping("/terms/{termId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT') or hasAuthority('EXAM_SETUP')")
    @Operation(summary = "Get exam term detail")
    public ResponseEntity<ApiResponse<ExamTermDto>> getTerm(@PathVariable Long termId) {
        ExamTermDto term = examinationService.getTermById(termId);
        return ResponseEntity.ok(ApiResponse.success("Exam term retrieved successfully", term));
    }

    @PostMapping("/terms")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL') or hasAuthority('EXAM_SETUP')")
    @Operation(summary = "Create an exam term")
    public ResponseEntity<ApiResponse<ExamTermDto>> createTerm(
            @Valid @RequestBody CreateExamTermDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        ExamTermDto created = examinationService.createTerm(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Exam term created successfully", created));
    }

    @PutMapping("/terms/{termId}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL') or hasAuthority('EXAM_SETUP')")
    @Operation(summary = "Update exam term status")
    public ResponseEntity<ApiResponse<ExamTermDto>> updateTermStatus(
            @PathVariable Long termId,
            @RequestParam ExamTermStatus status,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        ExamTermDto updated = examinationService.updateTermStatus(termId, status, actor);
        return ResponseEntity.ok(ApiResponse.success("Exam term status updated successfully", updated));
    }

    // =========================================================================
    // 2. ASSESSMENTS
    // =========================================================================

    @GetMapping("/assessments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('EXAM_SETUP') or hasAuthority('EXAM_MARKS_ENTER')")
    @Operation(summary = "Get assessments for a term and class/subject")
    public ResponseEntity<ApiResponse<List<ExamAssessmentDto>>> getAssessments(
            @RequestParam Long termId,
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) Long subjectId) {
        List<ExamAssessmentDto> list = examinationService.getAssessments(termId, classId, subjectId);
        return ResponseEntity.ok(ApiResponse.success("Assessments retrieved successfully", list));
    }

    @PostMapping("/assessments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL') or hasAuthority('EXAM_SETUP')")
    @Operation(summary = "Create an assessment component for an exam term")
    public ResponseEntity<ApiResponse<ExamAssessmentDto>> createAssessment(
            @Valid @RequestBody CreateExamAssessmentDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        ExamAssessmentDto created = examinationService.createAssessment(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Assessment created successfully", created));
    }

    // =========================================================================
    // 3. MARKS ENTRY
    // =========================================================================

    @GetMapping("/marks")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('EXAM_MARKS_ENTER')")
    @Operation(summary = "Get student marksheet for an assessment and section")
    public ResponseEntity<ApiResponse<List<StudentMarksDto>>> getMarksByAssessmentAndSection(
            @RequestParam Long assessmentId,
            @RequestParam Long sectionId) {
        List<StudentMarksDto> marks = examinationService.getMarksByAssessmentAndSection(assessmentId, sectionId);
        return ResponseEntity.ok(ApiResponse.success("Assessment marks retrieved successfully", marks));
    }

    @PostMapping("/marks/batch")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('EXAM_MARKS_ENTER')")
    @Operation(summary = "Batch submit or update student marks for an assessment")
    public ResponseEntity<ApiResponse<List<StudentMarksDto>>> saveBatchMarks(
            @Valid @RequestBody BatchMarksEntryRequestDto request,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        List<StudentMarksDto> result = examinationService.saveBatchMarks(request, null, actor);
        return ResponseEntity.ok(ApiResponse.success("Batch marks recorded successfully", result));
    }

    // =========================================================================
    // 4. CO-SCHOLASTIC
    // =========================================================================

    @GetMapping("/coscholastic/activities")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT') or hasAuthority('EXAM_SETUP')")
    @Operation(summary = "Get list of co-scholastic activities")
    public ResponseEntity<ApiResponse<List<CoscholasticActivityDto>>> getCoscholasticActivities() {
        List<CoscholasticActivityDto> list = examinationService.getCoscholasticActivities();
        return ResponseEntity.ok(ApiResponse.success("Activities retrieved successfully", list));
    }

    @GetMapping("/coscholastic/grades")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('EXAM_MARKS_ENTER')")
    @Operation(summary = "Get co-scholastic grades for a section")
    public ResponseEntity<ApiResponse<List<StudentCoscholasticGradeDto>>> getCoscholasticGrades(
            @RequestParam Long termId,
            @RequestParam Long sectionId) {
        List<StudentCoscholasticGradeDto> list = examinationService.getCoscholasticGradesBySection(termId, sectionId);
        return ResponseEntity.ok(ApiResponse.success("Co-scholastic grades retrieved successfully", list));
    }

    @PostMapping("/coscholastic/grades/batch")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('EXAM_MARKS_ENTER')")
    @Operation(summary = "Batch record student co-scholastic grades")
    public ResponseEntity<ApiResponse<String>> saveBatchCoscholasticGrades(
            @Valid @RequestBody BatchCoscholasticEntryRequestDto request,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        examinationService.saveBatchCoscholasticGrades(request, actor);
        return ResponseEntity.ok(ApiResponse.success("Co-scholastic grades recorded successfully", "OK"));
    }

    // =========================================================================
    // 5. REPORT CARDS
    // =========================================================================

    @PostMapping("/report-cards/compile")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL') or hasAuthority('RESULT_PUBLISH')")
    @Operation(summary = "Compile and publish official report cards for a section")
    public ResponseEntity<ApiResponse<List<StudentReportCardDto>>> compileReportCards(
            @RequestParam Long termId,
            @RequestParam Long classId,
            @RequestParam Long sectionId,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        List<StudentReportCardDto> cards = examinationService.compileAndPublishReportCards(termId, classId, sectionId, actor);
        return ResponseEntity.ok(ApiResponse.success("Report cards compiled and published successfully", cards));
    }

    @GetMapping("/report-cards")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('RESULT_REVIEW')")
    @Operation(summary = "Get published report cards for a class section")
    public ResponseEntity<ApiResponse<List<StudentReportCardDto>>> getReportCards(
            @RequestParam Long termId,
            @RequestParam Long classId,
            @RequestParam Long sectionId) {
        List<StudentReportCardDto> list = examinationService.getReportCardsBySection(termId, classId, sectionId);
        return ResponseEntity.ok(ApiResponse.success("Report cards retrieved successfully", list));
    }

    @GetMapping("/report-cards/full")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT') or hasAuthority('STUDENT_READ')")
    @Operation(summary = "Get full CBSE-compliant report card for a student")
    public ResponseEntity<ApiResponse<CBSEFullReportCardDto>> getFullReportCard(
            @RequestParam Long termId,
            @RequestParam Long studentId) {
        CBSEFullReportCardDto card = examinationService.getFullCBSEReportCard(termId, studentId);
        return ResponseEntity.ok(ApiResponse.success("Full CBSE report card generated successfully", card));
    }

    // =========================================================================
    // 6. ANALYTICS
    // =========================================================================

    @GetMapping("/analytics")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('RESULT_REVIEW')")
    @Operation(summary = "Get examination class performance analytics and subject breakdowns")
    public ResponseEntity<ApiResponse<ExamClassAnalyticsDto>> getClassAnalytics(
            @RequestParam Long termId,
            @RequestParam Long classId) {
        ExamClassAnalyticsDto analytics = examinationService.getClassAnalytics(termId, classId);
        return ResponseEntity.ok(ApiResponse.success("Class exam analytics retrieved successfully", analytics));
    }
}
