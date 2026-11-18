package com.school.management.modules.transport.dto;

import com.school.management.modules.transport.domain.AllocationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentTransportAllocationDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private String rollNumber;
    private String className;
    private String sectionName;
    private Long routeId;
    private String routeCode;
    private String routeName;
    private Long stopId;
    private String stopName;
    private Integer stopOrder;
    private String pickupTime;
    private String dropTime;
    private Long academicYearId;
    private String academicYearName;
    private LocalDate startDate;
    private LocalDate endDate;
    private AllocationStatus status;
    private String emergencyPhone;
}
