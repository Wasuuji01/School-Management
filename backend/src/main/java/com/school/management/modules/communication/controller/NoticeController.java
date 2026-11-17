package com.school.management.modules.communication.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.communication.domain.NoticeAudience;
import com.school.management.modules.communication.dto.CreateNoticeDto;
import com.school.management.modules.communication.dto.NoticeDto;
import com.school.management.modules.communication.dto.NoticeStatsDto;
import com.school.management.modules.communication.service.NoticeService;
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
@RequestMapping("/api/v1/notices")
@Tag(name = "Notices & Communication Operations", description = "Broadcast institutional announcements, circulars, and target audience notifications")
public class NoticeController {

    private final NoticeService noticeService;

    public NoticeController(NoticeService noticeService) {
        this.noticeService = noticeService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT', 'ACCOUNTANT', 'RECEPTIONIST')")
    @Operation(summary = "Get active notices for specified audience")
    public ResponseEntity<ApiResponse<List<NoticeDto>>> getActiveNotices(
            @RequestParam(required = false, defaultValue = "ALL") NoticeAudience audience) {
        List<NoticeDto> list = noticeService.getActiveNotices(audience);
        return ResponseEntity.ok(ApiResponse.success("Notices retrieved successfully", list));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER')")
    @Operation(summary = "Get all notices (including expired and inactive)")
    public ResponseEntity<ApiResponse<List<NoticeDto>>> getAllNotices() {
        List<NoticeDto> list = noticeService.getAllNotices();
        return ResponseEntity.ok(ApiResponse.success("All notices retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT')")
    @Operation(summary = "Get notice detail")
    public ResponseEntity<ApiResponse<NoticeDto>> getNoticeById(@PathVariable Long id) {
        NoticeDto notice = noticeService.getNoticeById(id);
        return ResponseEntity.ok(ApiResponse.success("Notice retrieved successfully", notice));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER') or hasAuthority('NOTICE_CREATE')")
    @Operation(summary = "Publish a new school notice or circular")
    public ResponseEntity<ApiResponse<NoticeDto>> createNotice(
            @Valid @RequestBody CreateNoticeDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        NoticeDto created = noticeService.createNotice(dto, null, actor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Notice published successfully", created));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL') or hasAuthority('NOTICE_CREATE')")
    @Operation(summary = "Toggle notice active/inactive status")
    public ResponseEntity<ApiResponse<NoticeDto>> toggleStatus(
            @PathVariable Long id,
            @RequestParam boolean active,
            @AuthenticationPrincipal UserDetails userDetails) {
        String actor = userDetails != null ? userDetails.getUsername() : "system";
        NoticeDto updated = noticeService.toggleNoticeStatus(id, active, actor);
        return ResponseEntity.ok(ApiResponse.success("Notice status updated successfully", updated));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT')")
    @Operation(summary = "Get notices metrics overview")
    public ResponseEntity<ApiResponse<NoticeStatsDto>> getNoticeStats() {
        NoticeStatsDto stats = noticeService.getNoticeStats();
        return ResponseEntity.ok(ApiResponse.success("Notice stats retrieved successfully", stats));
    }
}
