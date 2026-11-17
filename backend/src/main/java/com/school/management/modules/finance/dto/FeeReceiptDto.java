package com.school.management.modules.finance.dto;

import com.school.management.modules.finance.domain.FeePayment;
import com.school.management.modules.finance.domain.PaymentMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeReceiptDto {
    private Long id;
    private String receiptNumber;
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private String className;
    private String sectionName;
    private String academicYearName;
    private BigDecimal totalAmountPaid;
    private PaymentMode paymentMode;
    private String transactionReference;
    private LocalDate paymentDate;
    private String remarks;
    private String cashierUsername;
    private LocalDateTime createdAt;
    private List<FeeReceiptItemDto> items;

    public static FeeReceiptDto fromEntity(FeePayment fp) {
        List<FeeReceiptItemDto> itemDtos = fp.getItems().stream()
                .map(item -> FeeReceiptItemDto.builder()
                        .allocationId(item.getStudentFeeAllocation().getId())
                        .feeHeadName(item.getStudentFeeAllocation().getFeeStructure().getFeeHead().getName())
                        .feeHeadCode(item.getStudentFeeAllocation().getFeeStructure().getFeeHead().getCode())
                        .originalAmount(item.getStudentFeeAllocation().getOriginalAmount())
                        .discountAmount(item.getStudentFeeAllocation().getDiscountAmount())
                        .netAmount(item.getStudentFeeAllocation().getNetAmount())
                        .amountPaid(item.getAmountPaid())
                        .remainingAmount(item.getStudentFeeAllocation().getRemainingAmount())
                        .status(item.getStudentFeeAllocation().getStatus().name())
                        .build())
                .collect(Collectors.toList());

        return FeeReceiptDto.builder()
                .id(fp.getId())
                .receiptNumber(fp.getReceiptNumber())
                .studentId(fp.getStudent().getId())
                .studentName(fp.getStudent().getFullName())
                .admissionNumber(fp.getStudent().getAdmissionNumber())
                .className(fp.getStudent().getSchoolClass() != null ? fp.getStudent().getSchoolClass().getName() : "")
                .sectionName(fp.getStudent().getSection() != null ? fp.getStudent().getSection().getName() : "")
                .academicYearName(fp.getAcademicYear().getName())
                .totalAmountPaid(fp.getTotalAmountPaid())
                .paymentMode(fp.getPaymentMode())
                .transactionReference(fp.getTransactionReference())
                .paymentDate(fp.getPaymentDate())
                .remarks(fp.getRemarks())
                .cashierUsername(fp.getCashierUsername())
                .createdAt(fp.getCreatedAt())
                .items(itemDtos)
                .build();
    }
}
