package com.school.management.modules.academics.controller;

import com.school.management.common.response.ApiResponse;
import com.school.management.modules.academics.dto.CreateRoomRequestDto;
import com.school.management.modules.academics.dto.RoomDto;
import com.school.management.modules.academics.service.RoomService;
import com.school.management.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@Tag(name = "Rooms & Infrastructure", description = "Classrooms, laboratories, halls, and capacity management")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('TIMETABLE_MANAGE')")
    @Operation(summary = "List Rooms", description = "Get all campus facilities, classrooms, and labs")
    public ResponseEntity<ApiResponse<List<RoomDto>>> getAllRooms() {
        List<RoomDto> rooms = roomService.getAllRooms();
        return ResponseEntity.ok(ApiResponse.success(rooms));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('CLASS_MANAGE') or hasAuthority('TIMETABLE_MANAGE')")
    @Operation(summary = "Get Room", description = "Fetch room details by ID")
    public ResponseEntity<ApiResponse<RoomDto>> getRoomById(@PathVariable Long id) {
        RoomDto room = roomService.getRoomById(id);
        return ResponseEntity.ok(ApiResponse.success(room));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('CLASS_MANAGE')")
    @Operation(summary = "Create Room", description = "Add a new campus room or laboratory")
    public ResponseEntity<ApiResponse<RoomDto>> createRoom(
            @Valid @RequestBody CreateRoomRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String actor = principal != null ? principal.getUsername() : "system";
        RoomDto created = roomService.createRoom(dto, actor);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(created));
    }
}
