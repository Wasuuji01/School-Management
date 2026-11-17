package com.school.management.modules.finance.dto;

import com.school.management.modules.finance.domain.ConcessionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateFeeConcessionDto {

    @NotBlank(message = "Concession name is required")
    private String name;

    @NotBlank(message = "Concession code is required")
    private String code;

    @NotNull(message = "Concession type is required")
    private ConcessionType concessionType;

    @NotNull(message = "Concession value is required")
    @DecimalMin(value = "0.00", message = "Concession value must be non-negative")
    private BigDecimal concessionValue;

    private String description;
}
