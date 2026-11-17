package com.school.management.modules.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DefaulterReportDto {
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private String className;
    private String sectionName;
    private String parentName;
    private String parentPhone;
    private BigDecimal totalOverdueAmount;
    private int overdueInstallmentsCount;
    private LocalDate earliestDueDate;
    private long daysOverdue;
}
