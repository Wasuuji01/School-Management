package com.school.management.modules.transport.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RouteStopDto {
    private Long id;
    private Long routeId;
    private String stopName;
    private Integer stopOrder;
    private String pickupTime;
    private String dropTime;
    private BigDecimal distanceKm;
    private long allocatedStudentsCount;
}
