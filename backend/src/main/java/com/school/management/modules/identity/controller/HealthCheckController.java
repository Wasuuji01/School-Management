package com.school.management.modules.identity.controller;

import com.school.management.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/health")
@Tag(name = "System Health", description = "System liveness and readiness status")
public class HealthCheckController {

    @GetMapping
    @Operation(summary = "Application Health Check", description = "Public health endpoint returning system metadata")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkHealth() {
        Map<String, Object> healthInfo = Map.of(
                "status", "UP",
                "service", "School Management System API",
                "version", "1.0.0",
                "board", "CBSE"
        );
        return ResponseEntity.ok(ApiResponse.success(healthInfo));
    }
}
