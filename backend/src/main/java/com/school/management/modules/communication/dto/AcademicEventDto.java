package com.school.management.modules.communication.dto;

import com.school.management.modules.communication.domain.EventType;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AcademicEventDto {
    private Long id;
    private Long academicYearId;
    private String academicYearName;
    private String title;
    private String description;
    private EventType eventType;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean holiday;
}
