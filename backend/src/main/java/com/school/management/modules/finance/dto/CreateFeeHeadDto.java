package com.school.management.modules.finance.dto;

import com.school.management.modules.finance.domain.FeePeriod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateFeeHeadDto {

    @NotBlank(message = "Fee head name is required")
    private String name;

    @NotBlank(message = "Fee head code is required")
    private String code;

    private String description;

    @NotNull(message = "Fee frequency period is required")
    private FeePeriod feePeriod;

    private boolean refundable;
}
