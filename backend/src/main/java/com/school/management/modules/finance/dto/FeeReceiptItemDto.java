package com.school.management.modules.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeReceiptItemDto {
    private Long allocationId;
    private String feeHeadName;
    private String feeHeadCode;
    private BigDecimal originalAmount;
    private BigDecimal discountAmount;
    private BigDecimal netAmount;
    private BigDecimal amountPaid;
    private BigDecimal remainingAmount;
    private String status;
}
