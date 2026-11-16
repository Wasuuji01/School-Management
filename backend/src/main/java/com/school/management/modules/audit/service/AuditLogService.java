package com.school.management.modules.audit.service;

import com.school.management.common.response.PagedResponse;
import com.school.management.common.util.RequestContext;
import com.school.management.modules.audit.domain.AuditEvent;
import com.school.management.modules.audit.dto.AuditEventDto;
import com.school.management.modules.audit.repository.AuditEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AuditLogService {

    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);
    private final AuditEventRepository auditEventRepository;

    public AuditLogService(AuditEventRepository auditEventRepository) {
        this.auditEventRepository = auditEventRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logEvent(Long actorUserId, String action, String targetType, String targetId,
                         String outcome, String detail, String ipAddress) {
        try {
            AuditEvent event = AuditEvent.builder()
                    .actorUserId(actorUserId)
                    .action(action)
                    .targetType(targetType)
                    .targetId(targetId)
                    .outcome(outcome)
                    .detail(detail)
                    .ipAddress(ipAddress)
                    .requestId(RequestContext.getRequestId())
                    .createdAt(LocalDateTime.now())
                    .build();

            auditEventRepository.save(event);
        } catch (Exception ex) {
            log.error("Failed to write audit event [action={}, targetType={}]", action, targetType, ex);
        }
    }

    @Transactional(readOnly = true)
    public PagedResponse<AuditEventDto> getAuditLogs(Long actorUserId, String action, String targetType,
                                                     LocalDateTime startDate, LocalDateTime endDate,
                                                     Pageable pageable) {
        Page<AuditEvent> page = auditEventRepository.searchEvents(
                actorUserId, action, targetType, startDate, endDate, pageable
        );
        return PagedResponse.from(page.map(AuditEventDto::fromEntity));
    }
}
