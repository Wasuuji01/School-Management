package com.school.management.modules.finance.dto;

import com.school.management.modules.finance.domain.FeeAllocationStatus;
import com.school.management.modules.finance.domain.StudentFeeAllocation;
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
public class StudentFeeAllocationDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private String rollNumber;
    private String className;
    private String sectionName;
    private Long feeStructureId;
    private String feeHeadName;
    private String feeHeadCode;
    private String feePeriod;
    private BigDecimal originalAmount;
    private BigDecimal discountAmount;
    private BigDecimal netAmount;
    private BigDecimal paidAmount;
    private BigDecimal remainingAmount;
    private LocalDate dueDate;
    private FeeAllocationStatus status;
    private String concessionName;

    public static StudentFeeAllocationDto fromEntity(StudentFeeAllocation sfa) {
        return StudentFeeAllocationDto.builder()
                .id(sfa.getId())
                .studentId(sfa.getStudent().getId())
                .studentName(sfa.getStudent().getFullName())
                .admissionNumber(sfa.getStudent().getAdmissionNumber())
                .rollNumber(sfa.getStudent().getRollNumber())
                .className(sfa.getStudent().getSchoolClass() != null ? sfa.getStudent().getSchoolClass().getName() : "")
                .sectionName(sfa.getStudent().getSection() != null ? sfa.getStudent().getSection().getName() : "")
                .feeStructureId(sfa.getFeeStructure().getId())
                .feeHeadName(sfa.getFeeStructure().getFeeHead().getName())
                .feeHeadCode(sfa.getFeeStructure().getFeeHead().getCode())
                .feePeriod(sfa.getFeeStructure().getFeeHead().getFeePeriod().name())
                .originalAmount(sfa.getOriginalAmount())
                .discountAmount(sfa.getDiscountAmount())
                .netAmount(sfa.getNetAmount())
                .paidAmount(sfa.getPaidAmount())
                .remainingAmount(sfa.getRemainingAmount())
                .dueDate(sfa.getDueDate())
                .status(sfa.getStatus())
                .concessionName(sfa.getConcession() != null ? sfa.getConcession().getName() : null)
                .build();
    }
}
