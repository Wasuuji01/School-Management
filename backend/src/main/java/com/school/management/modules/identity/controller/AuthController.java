package com.school.management.modules.identity.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.identity.dto.AuthResponseDto;
import com.school.management.modules.identity.dto.LoginRequestDto;
import com.school.management.modules.identity.dto.UserResponseDto;
import com.school.management.modules.identity.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@Tag(name = "Authentication", description = "Login, user profile session, and token synchronization")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "User Login", description = "Authenticate with username/email and password to receive JWT bearer token")
    public ResponseEntity<ApiResponse<AuthResponseDto>> login(
            @Valid @RequestBody LoginRequestDto loginRequest,
            HttpServletRequest request
    ) {
        String clientIp = getClientIp(request);
        AuthResponseDto response = authService.login(loginRequest, clientIp);
        return ResponseEntity.ok(ApiResponse.success("Authentication successful", response));
    }

    @GetMapping("/me")
    @Operation(summary = "Current User Profile", description = "Get profile and granted permissions of the authenticated user")
    public ResponseEntity<ApiResponse<UserResponseDto>> getCurrentUser() {
        UserResponseDto user = authService.getCurrentUser();
        return ResponseEntity.ok(ApiResponse.success(user));
    }

    @PostMapping("/sync")
    @Operation(summary = "Supabase Auth Sync", description = "Synchronize Supabase Auth user record with internal MySQL profile")
    public ResponseEntity<ApiResponse<UserResponseDto>> syncSupabaseUser(
            @RequestBody Map<String, String> payload,
            HttpServletRequest request
    ) {
        String supabaseUid = payload.get("supabaseUid");
        String email = payload.get("email");
        String clientIp = getClientIp(request);

        UserResponseDto user = authService.syncSupabaseUser(supabaseUid, email, clientIp);
        return ResponseEntity.ok(ApiResponse.success("User synchronized successfully", user));
    }

    @PostMapping("/logout")
    @Operation(summary = "User Logout", description = "Stateless logout notification")
    public ResponseEntity<ApiResponse<String>> logout() {
        return ResponseEntity.ok(ApiResponse.success("Logged out successfully", null));
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
