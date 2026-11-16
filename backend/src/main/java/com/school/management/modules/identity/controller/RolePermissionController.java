package com.school.management.modules.identity.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.identity.dto.PermissionDto;
import com.school.management.modules.identity.dto.RoleDto;
import com.school.management.modules.identity.service.RolePermissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping
@Tag(name = "Roles & Permissions", description = "Query institutional roles and RBAC permission catalog")
public class RolePermissionController {

    private final RolePermissionService rolePermissionService;

    public RolePermissionController(RolePermissionService rolePermissionService) {
        this.rolePermissionService = rolePermissionService;
    }

    @GetMapping("/roles")
    @PreAuthorize("hasAuthority('USER_READ') or hasAuthority('ROLE_MANAGE')")
    @Operation(summary = "List Roles", description = "Get all defined system and custom school roles")
    public ResponseEntity<ApiResponse<List<RoleDto>>> getAllRoles() {
        List<RoleDto> roles = rolePermissionService.getAllRoles();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }

    @GetMapping("/permissions")
    @PreAuthorize("hasAuthority('ROLE_MANAGE')")
    @Operation(summary = "List Permissions", description = "Get all granular permissions categorized by system module")
    public ResponseEntity<ApiResponse<List<PermissionDto>>> getAllPermissions() {
        List<PermissionDto> permissions = rolePermissionService.getAllPermissions();
        return ResponseEntity.ok(ApiResponse.success(permissions));
    }
}
