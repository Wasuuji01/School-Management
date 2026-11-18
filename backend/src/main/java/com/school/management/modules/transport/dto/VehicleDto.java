package com.school.management.modules.transport.dto;

import com.school.management.modules.transport.domain.VehicleStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VehicleDto {
    private Long id;
    private String registrationNumber;
    private String model;
    private Integer capacity;
    private String driverName;
    private String driverPhone;
    private String driverLicense;
    private String helperName;
    private String helperPhone;
    private VehicleStatus status;
    private LocalDate insuranceExpiry;
    private LocalDate fitnessExpiry;
}
