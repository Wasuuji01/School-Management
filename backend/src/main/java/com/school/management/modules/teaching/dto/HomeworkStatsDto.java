package com.school.management.modules.teaching.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HomeworkStatsDto {
    private long totalAssigned;
    private long totalSubmissions;
    private long pendingEvaluations;
    private long evaluatedCount;
}
