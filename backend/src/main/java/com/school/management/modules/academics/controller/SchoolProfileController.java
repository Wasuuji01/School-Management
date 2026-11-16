package com.school.management.modules.academics.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.academics.dto.SchoolProfileDto;
import com.school.management.modules.academics.dto.UpdateSchoolProfileRequestDto;
import com.school.management.modules.academics.service.SchoolProfileService;
import com.school.management.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/school-profile")
@Tag(name = "School Profile", description = "Institutional CBSE metadata, contact details, and school settings")
public class SchoolProfileController {

    private final SchoolProfileService schoolProfileService;

    public SchoolProfileController(SchoolProfileService schoolProfileService) {
        this.schoolProfileService = schoolProfileService;
    }

    @GetMapping
    @Operation(summary = "Get School Profile", description = "Retrieve institutional CBSE profile and school details")
    public ResponseEntity<ApiResponse<SchoolProfileDto>> getSchoolProfile() {
        SchoolProfileDto profile = schoolProfileService.getSchoolProfile();
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping
    @PreAuthorize("hasAuthority('SCHOOL_CONFIG')")
    @Operation(summary = "Update School Profile", description = "Update school CBSE metadata, contact info, and branding")
    public ResponseEntity<ApiResponse<SchoolProfileDto>> updateSchoolProfile(
            @Valid @RequestBody UpdateSchoolProfileRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        SchoolProfileDto updated = schoolProfileService.updateSchoolProfile(dto, actor);
        return ResponseEntity.ok(ApiResponse.success("School profile updated successfully", updated));
    }
}
