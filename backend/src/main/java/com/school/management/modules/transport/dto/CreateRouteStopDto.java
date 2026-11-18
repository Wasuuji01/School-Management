package com.school.management.modules.transport.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateRouteStopDto {

    @NotBlank(message = "Stop name is required")
    private String stopName;

    @NotNull(message = "Stop order is required")
    private Integer stopOrder;

    private String pickupTime;
    private String dropTime;
    private BigDecimal distanceKm;
}
