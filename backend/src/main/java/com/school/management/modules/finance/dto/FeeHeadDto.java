package com.school.management.modules.finance.dto;

import com.school.management.modules.finance.domain.FeeHead;
import com.school.management.modules.finance.domain.FeePeriod;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeHeadDto {
    private Long id;
    private String name;
    private String code;
    private String description;
    private FeePeriod feePeriod;
    private boolean refundable;
    private LocalDateTime createdAt;

    public static FeeHeadDto fromEntity(FeeHead fh) {
        return FeeHeadDto.builder()
                .id(fh.getId())
                .name(fh.getName())
                .code(fh.getCode())
                .description(fh.getDescription())
                .feePeriod(fh.getFeePeriod())
                .refundable(fh.isRefundable())
                .createdAt(fh.getCreatedAt())
                .build();
    }
}
