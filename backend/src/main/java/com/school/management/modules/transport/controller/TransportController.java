package com.school.management.modules.transport.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.transport.domain.VehicleStatus;
import com.school.management.modules.transport.dto.*;
import com.school.management.modules.transport.service.TransportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/transport")
@RequiredArgsConstructor
@Tag(name = "Transport Management", description = "Endpoints for vehicle fleet, transport routes, bus stops, and student passenger allocations")
public class TransportController {

    private final TransportService transportService;

    // --- Vehicles ---

    @GetMapping("/vehicles")
    @Operation(summary = "Get list of all transport vehicles in fleet")
    public ResponseEntity<ApiResponse<List<VehicleDto>>> getAllVehicles() {
        return ResponseEntity.ok(ApiResponse.success(transportService.getAllVehicles()));
    }

    @PostMapping("/vehicles")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL')")
    @Operation(summary = "Register a new vehicle in the transport fleet")
    public ResponseEntity<ApiResponse<VehicleDto>> createVehicle(@Valid @RequestBody CreateVehicleDto dto) {
        VehicleDto created = transportService.createVehicle(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @PutMapping("/vehicles/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL')")
    @Operation(summary = "Update vehicle operational status")
    public ResponseEntity<ApiResponse<VehicleDto>> updateVehicleStatus(
            @PathVariable Long id,
            @RequestParam VehicleStatus status
    ) {
        return ResponseEntity.ok(ApiResponse.success(transportService.updateVehicleStatus(id, status)));
    }

    // --- Routes & Stops ---

    @GetMapping("/routes")
    @Operation(summary = "Get list of transport routes")
    public ResponseEntity<ApiResponse<List<TransportRouteDto>>> getAllRoutes(
            @RequestParam(defaultValue = "false") boolean activeOnly
    ) {
        return ResponseEntity.ok(ApiResponse.success(transportService.getAllRoutes(activeOnly)));
    }

    @GetMapping("/routes/{id}")
    @Operation(summary = "Get route particulars with ordered stops")
    public ResponseEntity<ApiResponse<TransportRouteDto>> getRouteById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(transportService.getRouteById(id)));
    }

    @PostMapping("/routes")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL')")
    @Operation(summary = "Create a new transport route")
    public ResponseEntity<ApiResponse<TransportRouteDto>> createRoute(@Valid @RequestBody CreateTransportRouteDto dto) {
        TransportRouteDto created = transportService.createRoute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @GetMapping("/routes/{id}/stops")
    @Operation(summary = "Get all stops defined for a transport route")
    public ResponseEntity<ApiResponse<List<RouteStopDto>>> getStopsForRoute(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(transportService.getStopsForRoute(id)));
    }

    @PostMapping("/routes/{id}/stops")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL')")
    @Operation(summary = "Add a new stop to a transport route")
    public ResponseEntity<ApiResponse<RouteStopDto>> addStop(
            @PathVariable Long id,
            @Valid @RequestBody CreateRouteStopDto dto
    ) {
        RouteStopDto created = transportService.addStop(id, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    // --- Student Allocations ---

    @PostMapping("/allocations")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL')")
    @Operation(summary = "Allocate student to a transport route and bus stop")
    public ResponseEntity<ApiResponse<StudentTransportAllocationDto>> allocateStudent(
            @Valid @RequestBody AllocateTransportDto dto
    ) {
        StudentTransportAllocationDto created = transportService.allocateStudent(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }

    @DeleteMapping("/allocations/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL')")
    @Operation(summary = "Cancel an existing student transport allocation")
    public ResponseEntity<ApiResponse<StudentTransportAllocationDto>> cancelAllocation(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(transportService.cancelAllocation(id)));
    }

    @GetMapping("/routes/{id}/manifest")
    @Operation(summary = "Get passenger list / student manifest for a route")
    public ResponseEntity<ApiResponse<List<StudentTransportAllocationDto>>> getRouteManifest(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(transportService.getRouteManifest(id)));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get active transport allocation for a student")
    public ResponseEntity<ApiResponse<StudentTransportAllocationDto>> getStudentAllocation(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(transportService.getStudentAllocation(studentId)));
    }

    @GetMapping("/stats")
    @Operation(summary = "Get transport fleet and route utilization statistics")
    public ResponseEntity<ApiResponse<TransportStatsDto>> getStats() {
        return ResponseEntity.ok(ApiResponse.success(transportService.getTransportStats()));
    }
}
