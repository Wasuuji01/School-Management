package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.RoomType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateRoomRequestDto {

    @NotBlank(message = "Room number / identifier is required")
    private String roomNumber;

    private String buildingBlock;

    @Builder.Default
    private Integer floor = 0;

    @NotNull(message = "Room capacity is required")
    @Builder.Default
    private Integer capacity = 40;

    @NotNull(message = "Room type is required")
    @Builder.Default
    private RoomType roomType = RoomType.CLASSROOM;
}
