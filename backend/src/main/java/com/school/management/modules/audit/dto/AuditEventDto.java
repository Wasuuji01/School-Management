package com.school.management.modules.audit.dto;

import com.school.management.modules.audit.domain.AuditEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditEventDto {
    private Long id;
    private Long actorUserId;
    private String action;
    private String targetType;
    private String targetId;
    private String outcome;
    private String detail;
    private String ipAddress;
    private String requestId;
    private LocalDateTime createdAt;

    public static AuditEventDto fromEntity(AuditEvent event) {
        return AuditEventDto.builder()
                .id(event.getId())
                .actorUserId(event.getActorUserId())
                .action(event.getAction())
                .targetType(event.getTargetType())
                .targetId(event.getTargetId())
                .outcome(event.getOutcome())
                .detail(event.getDetail())
                .ipAddress(event.getIpAddress())
                .requestId(event.getRequestId())
                .createdAt(event.getCreatedAt())
                .build();
    }
}
