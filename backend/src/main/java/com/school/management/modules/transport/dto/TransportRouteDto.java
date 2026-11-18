package com.school.management.modules.transport.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransportRouteDto {
    private Long id;
    private String routeCode;
    private String routeName;
    private Long vehicleId;
    private String vehicleRegistration;
    private String vehicleModel;
    private Integer vehicleCapacity;
    private String driverName;
    private String driverPhone;
    private String startPoint;
    private String destination;
    private String morningDepartureTime;
    private String eveningDepartureTime;
    private BigDecimal monthlyFee;
    private Boolean active;
    private int stopCount;
    private long allocatedStudentsCount;
    private List<RouteStopDto> stops;
}
