package com.school.management.modules.communication.dto;

import com.school.management.modules.communication.domain.NoticeAudience;
import com.school.management.modules.communication.domain.NoticeCategory;
import com.school.management.modules.communication.domain.NoticePriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateNoticeDto {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Content is required")
    private String content;

    @NotNull(message = "Category is required")
    @Builder.Default
    private NoticeCategory category = NoticeCategory.GENERAL;

    @NotNull(message = "Target audience is required")
    @Builder.Default
    private NoticeAudience targetAudience = NoticeAudience.ALL;

    private Long classId;

    @NotNull(message = "Priority is required")
    @Builder.Default
    private NoticePriority priority = NoticePriority.NORMAL;

    private String attachmentUrl;

    private LocalDate expiresAt;
}
