package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.Room;
import com.school.management.modules.academics.domain.RoomType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomDto {
    private Long id;
    private String roomNumber;
    private String buildingBlock;
    private Integer floor;
    private Integer capacity;
    private RoomType roomType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static RoomDto fromEntity(Room r) {
        return RoomDto.builder()
                .id(r.getId())
                .roomNumber(r.getRoomNumber())
                .buildingBlock(r.getBuildingBlock())
                .floor(r.getFloor())
                .capacity(r.getCapacity())
                .roomType(r.getRoomType())
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }
}
