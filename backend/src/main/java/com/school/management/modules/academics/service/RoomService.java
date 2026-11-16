package com.school.management.modules.academics.service;

import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.Room;
import com.school.management.modules.academics.dto.CreateRoomRequestDto;
import com.school.management.modules.academics.dto.RoomDto;
import com.school.management.modules.academics.repository.RoomRepository;
import com.school.management.modules.audit.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final AuditLogService auditLogService;

    public RoomService(RoomRepository roomRepository, AuditLogService auditLogService) {
        this.roomRepository = roomRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<RoomDto> getAllRooms() {
        return roomRepository.findAllByOrderByRoomNumberAsc().stream()
                .map(RoomDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RoomDto getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));
        return RoomDto.fromEntity(room);
    }

    @Transactional
    public RoomDto createRoom(CreateRoomRequestDto dto, String actorUsername) {
        if (roomRepository.existsByRoomNumber(dto.getRoomNumber())) {
            throw new DuplicateResourceException("Room already exists with identifier: " + dto.getRoomNumber());
        }

        Room room = Room.builder()
                .roomNumber(dto.getRoomNumber().trim())
                .buildingBlock(dto.getBuildingBlock() != null ? dto.getBuildingBlock().trim() : null)
                .floor(dto.getFloor() != null ? dto.getFloor() : 0)
                .capacity(dto.getCapacity() != null ? dto.getCapacity() : 40)
                .roomType(dto.getRoomType())
                .createdBy(actorUsername)
                .build();

        Room saved = roomRepository.save(room);

        auditLogService.logEvent(
                null,
                "ROOM_CREATE",
                "ROOM",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"roomNumber\": \"" + saved.getRoomNumber() + "\", \"type\": \"" + saved.getRoomType() + "\"}",
                null
        );

        return RoomDto.fromEntity(saved);
    }
}
