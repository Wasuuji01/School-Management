package com.school.management.modules.student.controller;

import com.school.management.common.pagination.PaginationUtils;
import com.school.management.common.response.ApiResponse;
import com.school.management.common.response.PagedResponse;
import com.school.management.modules.student.domain.DocumentType;
import com.school.management.modules.student.domain.StudentStatus;
import com.school.management.modules.student.dto.*;
import com.school.management.modules.student.service.StudentService;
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

@RestController
@RequestMapping("/students")
@Tag(name = "Student Lifecycle", description = "Student intake, enrollment, directory search, academic profiles, and document vault")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('STUDENT_READ')")
    @Operation(summary = "Search Students", description = "Paginated student directory filtered by class, section, status, or keyword")
    public ResponseEntity<ApiResponse<PagedResponse<StudentDto>>> searchStudents(
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) Long sectionId,
            @RequestParam(required = false) StudentStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "25") Integer size,
            @RequestParam(defaultValue = "admissionNumber") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDirection
    ) {
        Pageable pageable = PaginationUtils.createPageable(page, size, sortBy, sortDirection);
        PagedResponse<StudentDto> students = studentService.searchStudents(classId, sectionId, status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(students));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('STUDENT_READ')")
    @Operation(summary = "Get Student", description = "Fetch student summary record by ID")
    public ResponseEntity<ApiResponse<StudentDto>> getStudentById(@PathVariable Long id) {
        StudentDto student = studentService.getStudentById(id);
        return ResponseEntity.ok(ApiResponse.success(student));
    }

    @GetMapping("/{id}/detail")
    @PreAuthorize("hasAuthority('STUDENT_READ')")
    @Operation(summary = "Get Student Detail", description = "Fetch complete 360-degree student profile including guardians, documents, and medical flags")
    public ResponseEntity<ApiResponse<StudentDetailDto>> getStudentDetail(@PathVariable Long id) {
        StudentDetailDto detail = studentService.getStudentDetail(id);
        return ResponseEntity.ok(ApiResponse.success(detail));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('STUDENT_WRITE') or hasAuthority('ADMISSION_CREATE')")
    @Operation(summary = "Enroll Student", description = "Intake a new student into a class/section with CBSE compliance data")
    public ResponseEntity<ApiResponse<StudentDto>> enrollStudent(
            @Valid @RequestBody CreateStudentRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        StudentDto enrolled = studentService.enrollStudent(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Student enrolled successfully", enrolled));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('STUDENT_WRITE')")
    @Operation(summary = "Update Student", description = "Update academic placement or personal information of a student")
    public ResponseEntity<ApiResponse<StudentDto>> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStudentRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        StudentDto updated = studentService.updateStudent(id, dto, actor);
        return ResponseEntity.ok(ApiResponse.success("Student updated successfully", updated));
    }

    @PostMapping("/{id}/documents")
    @PreAuthorize("hasAuthority('STUDENT_WRITE')")
    @Operation(summary = "Add Student Document", description = "Attach a certificate, marksheet, or Aadhaar file to student vault")
    public ResponseEntity<ApiResponse<StudentDocumentDto>> addDocument(
            @PathVariable Long id,
            @RequestParam DocumentType type,
            @RequestParam(required = false) String documentNumber,
            @RequestParam String fileUrl,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        StudentDocumentDto doc = studentService.addDocument(id, type, documentNumber, fileUrl, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(doc));
    }
}
