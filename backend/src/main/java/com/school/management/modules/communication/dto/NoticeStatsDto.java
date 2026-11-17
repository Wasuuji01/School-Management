package com.school.management.modules.communication.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoticeStatsDto {
    private long totalActive;
    private long urgentCount;
    private long academicCount;
    private long holidayCount;
}
