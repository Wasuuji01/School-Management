package com.school.management.modules.examination.dto;

import com.school.management.modules.examination.domain.GradingScaleType;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CoscholasticActivityDto {
    private Long id;
    private String name;
    private String code;
    private String category;
    private GradingScaleType scale;
    private Integer displayOrder;
}
