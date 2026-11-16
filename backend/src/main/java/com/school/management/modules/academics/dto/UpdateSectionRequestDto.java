package com.school.management.modules.academics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSectionRequestDto {
    private String name;
    private Integer maxCapacity;
    private Long roomId;
    private Long classTeacherId;
}
