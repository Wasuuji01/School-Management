package com.school.management.modules.transport.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransportStatsDto {
    private long totalVehicles;
    private long activeVehicles;
    private long totalRoutes;
    private long totalCapacity;
    private long allocatedStudents;
}
