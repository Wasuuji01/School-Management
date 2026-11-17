package com.school.management.modules.teaching.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubmitHomeworkDto {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    private String submissionText;

    private String attachmentUrl;
}
