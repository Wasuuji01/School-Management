package com.school.management.modules.finance.dto;

import com.school.management.modules.finance.domain.ConcessionType;
import com.school.management.modules.finance.domain.FeeConcession;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeConcessionDto {
    private Long id;
    private String name;
    private String code;
    private ConcessionType concessionType;
    private BigDecimal concessionValue;
    private String description;
    private boolean active;

    public static FeeConcessionDto fromEntity(FeeConcession fc) {
        return FeeConcessionDto.builder()
                .id(fc.getId())
                .name(fc.getName())
                .code(fc.getCode())
                .concessionType(fc.getConcessionType())
                .concessionValue(fc.getConcessionValue())
                .description(fc.getDescription())
                .active(fc.isActive())
                .build();
    }
}
