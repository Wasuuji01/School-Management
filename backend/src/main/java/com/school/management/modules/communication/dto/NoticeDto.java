package com.school.management.modules.communication.dto;

import com.school.management.modules.communication.domain.NoticeAudience;
import com.school.management.modules.communication.domain.NoticeCategory;
import com.school.management.modules.communication.domain.NoticePriority;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoticeDto {
    private Long id;
    private String title;
    private String content;
    private NoticeCategory category;
    private NoticeAudience targetAudience;
    private Long classId;
    private String className;
    private NoticePriority priority;
    private String attachmentUrl;
    private LocalDateTime publishedAt;
    private LocalDate expiresAt;
    private boolean active;
    private Long authorId;
    private String authorName;
}
