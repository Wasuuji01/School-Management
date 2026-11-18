package com.school.management.modules.transport.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTransportRouteDto {

    @NotBlank(message = "Route code is required")
    private String routeCode;

    @NotBlank(message = "Route name is required")
    private String routeName;

    private Long vehicleId;

    @NotBlank(message = "Start point is required")
    private String startPoint;

    @NotBlank(message = "Destination is required")
    private String destination;

    private String morningDepartureTime;
    private String eveningDepartureTime;
    private BigDecimal monthlyFee;
    private Boolean active;
}
