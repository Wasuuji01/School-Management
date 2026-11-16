package com.school.management.modules.identity.controller;

import com.school.management.common.pagination.PaginationUtils;
import com.school.management.common.response.ApiResponse;
import com.school.management.common.response.PagedResponse;
import com.school.management.modules.identity.domain.UserStatus;
import com.school.management.modules.identity.dto.*;
import com.school.management.modules.identity.service.UserService;
import com.school.management.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@Tag(name = "User Administration", description = "Manage users, statuses, and role assignments")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('USER_READ')")
    @Operation(summary = "List Users", description = "Paginated list of system users with optional status/role/text filters")
    public ResponseEntity<ApiResponse<PagedResponse<UserResponseDto>>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UserStatus status,
            @RequestParam(required = false) String roleCode,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "25") Integer size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection
    ) {
        Pageable pageable = PaginationUtils.createPageable(page, size, sortBy, sortDirection);
        PagedResponse<UserResponseDto> users = userService.getUsers(search, status, roleCode, pageable);
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('USER_READ')")
    @Operation(summary = "Get User Details", description = "Fetch complete user profile by user ID")
    public ResponseEntity<ApiResponse<UserResponseDto>> getUserById(@PathVariable Long id) {
        UserResponseDto user = userService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success(user));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('USER_CREATE')")
    @Operation(summary = "Create User", description = "Provision a new staff, teacher, or administrative user")
    public ResponseEntity<ApiResponse<UserResponseDto>> createUser(
            @Valid @RequestBody CreateUserRequestDto request,
            @AuthenticationPrincipal UserPrincipal principal,
            HttpServletRequest httpRequest
    ) {
        Long actorId = principal != null ? principal.getId() : null;
        String clientIp = getClientIp(httpRequest);
        UserResponseDto created = userService.createUser(request, actorId, clientIp);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User created successfully", created));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAuthority('USER_UPDATE')")
    @Operation(summary = "Update User Profile", description = "Modify contact email or phone for existing user")
    public ResponseEntity<ApiResponse<UserResponseDto>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequestDto request,
            @AuthenticationPrincipal UserPrincipal principal,
            HttpServletRequest httpRequest
    ) {
        Long actorId = principal != null ? principal.getId() : null;
        String clientIp = getClientIp(httpRequest);
        UserResponseDto updated = userService.updateUser(id, request, actorId, clientIp);
        return ResponseEntity.ok(ApiResponse.success("User updated successfully", updated));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('USER_UPDATE')")
    @Operation(summary = "Change User Status", description = "Activate, suspend, or deactivate a user account")
    public ResponseEntity<ApiResponse<UserResponseDto>> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequestDto request,
            @AuthenticationPrincipal UserPrincipal principal,
            HttpServletRequest httpRequest
    ) {
        Long actorId = principal != null ? principal.getId() : null;
        String clientIp = getClientIp(httpRequest);
        UserResponseDto updated = userService.updateUserStatus(id, request, actorId, clientIp);
        return ResponseEntity.ok(ApiResponse.success("User status changed to " + request.getStatus(), updated));
    }

    @PutMapping("/{id}/roles")
    @PreAuthorize("hasAuthority('ROLE_MANAGE')")
    @Operation(summary = "Assign User Roles", description = "Update role memberships for a user account")
    public ResponseEntity<ApiResponse<UserResponseDto>> assignRoles(
            @PathVariable Long id,
            @Valid @RequestBody AssignRolesRequestDto request,
            @AuthenticationPrincipal UserPrincipal principal,
            HttpServletRequest httpRequest
    ) {
        Long actorId = principal != null ? principal.getId() : null;
        String clientIp = getClientIp(httpRequest);
        UserResponseDto updated = userService.assignRoles(id, request, actorId, clientIp);
        return ResponseEntity.ok(ApiResponse.success("Roles updated successfully", updated));
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
