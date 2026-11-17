package com.school.management.modules.communication.dto;

import com.school.management.modules.communication.domain.EventType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateAcademicEventDto {

    @NotNull(message = "Academic year is required")
    private Long academicYearId;

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Event type is required")
    @Builder.Default
    private EventType eventType = EventType.EVENT;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @Builder.Default
    private boolean holiday = false;
}
