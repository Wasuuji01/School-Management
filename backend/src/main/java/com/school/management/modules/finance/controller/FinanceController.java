package com.school.management.modules.finance.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.finance.dto.*;
import com.school.management.modules.finance.service.FinanceService;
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
@RequestMapping("/api/v1/finance")
@Tag(name = "Finance & Fees Operations", description = "Fee heads, class-wise structures, concessions, student ledger dues, payment collection, and receipts")
public class FinanceController {

    private final FinanceService financeService;

    public FinanceController(FinanceService financeService) {
        this.financeService = financeService;
    }

    @GetMapping("/heads")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'TEACHER')")
    @Operation(summary = "Get list of all fee heads")
    public ResponseEntity<ApiResponse<List<FeeHeadDto>>> getFeeHeads() {
        List<FeeHeadDto> list = financeService.getFeeHeads();
        return ResponseEntity.ok(ApiResponse.success("Fee heads retrieved successfully", list));
    }

    @PostMapping("/heads")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Create a new fee head")
    public ResponseEntity<ApiResponse<FeeHeadDto>> createFeeHead(
            @Valid @RequestBody CreateFeeHeadDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        FeeHeadDto created = financeService.createFeeHead(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Fee head created successfully", created));
    }

    @GetMapping("/structures")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'TEACHER')")
    @Operation(summary = "Get fee structures filtered by class and academic year")
    public ResponseEntity<ApiResponse<List<FeeStructureDto>>> getFeeStructures(
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) Long academicYearId) {
        List<FeeStructureDto> list = financeService.getFeeStructures(classId, academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Fee structures retrieved successfully", list));
    }

    @PostMapping("/structures")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Configure a new class fee structure")
    public ResponseEntity<ApiResponse<FeeStructureDto>> createFeeStructure(
            @Valid @RequestBody CreateFeeStructureDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        FeeStructureDto created = financeService.createFeeStructure(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Fee structure configured successfully", created));
    }

    @GetMapping("/concessions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Get list of fee concessions & scholarships")
    public ResponseEntity<ApiResponse<List<FeeConcessionDto>>> getConcessions() {
        List<FeeConcessionDto> list = financeService.getConcessions();
        return ResponseEntity.ok(ApiResponse.success("Fee concessions retrieved successfully", list));
    }

    @PostMapping("/concessions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Create a new fee concession scheme")
    public ResponseEntity<ApiResponse<FeeConcessionDto>> createConcession(
            @Valid @RequestBody CreateFeeConcessionDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        FeeConcessionDto created = financeService.createConcession(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Fee concession created successfully", created));
    }

    @GetMapping("/students/{studentId}/dues")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'PARENT', 'STUDENT')")
    @Operation(summary = "Get student fee dues ledger for payment")
    public ResponseEntity<ApiResponse<List<StudentFeeAllocationDto>>> getStudentDues(
            @PathVariable Long studentId,
            @RequestParam(required = false) Long academicYearId) {
        List<StudentFeeAllocationDto> dues = financeService.getStudentDues(studentId, academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Student fee dues retrieved successfully", dues));
    }

    @PostMapping("/payments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Collect fee payment and generate official tax receipt")
    public ResponseEntity<ApiResponse<FeeReceiptDto>> collectPayment(
            @Valid @RequestBody CollectFeePaymentRequestDto req,
            @AuthenticationPrincipal UserDetails userDetails) {
        String cashier = userDetails != null ? userDetails.getUsername() : "system";
        FeeReceiptDto receipt = financeService.collectPayment(req, cashier);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Fee payment collected successfully (" + receipt.getReceiptNumber() + ")", receipt));
    }

    @GetMapping("/receipts/{receiptNumber}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'PARENT', 'STUDENT')")
    @Operation(summary = "Get printable fee receipt by receipt number")
    public ResponseEntity<ApiResponse<FeeReceiptDto>> getReceipt(@PathVariable String receiptNumber) {
        FeeReceiptDto receipt = financeService.getReceiptByNumber(receiptNumber);
        return ResponseEntity.ok(ApiResponse.success("Receipt retrieved successfully", receipt));
    }

    @GetMapping("/payments/recent")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Get recent fee payment transactions")
    public ResponseEntity<ApiResponse<List<FeeReceiptDto>>> getRecentPayments() {
        List<FeeReceiptDto> recent = financeService.getRecentPayments();
        return ResponseEntity.ok(ApiResponse.success("Recent payments retrieved successfully", recent));
    }

    @GetMapping("/reports/defaulters")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Get fee defaulters report with days overdue and contacts")
    public ResponseEntity<ApiResponse<List<DefaulterReportDto>>> getDefaultersReport() {
        List<DefaulterReportDto> report = financeService.getDefaultersReport();
        return ResponseEntity.ok(ApiResponse.success("Defaulters report generated successfully", report));
    }

    @GetMapping("/reports/overview")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT')")
    @Operation(summary = "Get overall financial KPIs: billed, collected, outstanding, and defaulters")
    public ResponseEntity<ApiResponse<FinanceOverviewDto>> getFinanceOverview(
            @RequestParam(required = false) Long academicYearId) {
        FinanceOverviewDto overview = financeService.getFinanceOverview(academicYearId);
        return ResponseEntity.ok(ApiResponse.success("Financial overview calculated successfully", overview));
    }
}
