package com.school.management.modules.communication.service;

import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.communication.domain.Notice;
import com.school.management.modules.communication.domain.NoticeAudience;
import com.school.management.modules.communication.domain.NoticeCategory;
import com.school.management.modules.communication.dto.CreateNoticeDto;
import com.school.management.modules.communication.dto.NoticeDto;
import com.school.management.modules.communication.dto.NoticeStatsDto;
import com.school.management.modules.communication.repository.NoticeRepository;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticeRepository noticeRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<NoticeDto> getActiveNotices(NoticeAudience audience) {
        LocalDate today = LocalDate.now();
        List<Notice> list;
        if (audience != null && audience != NoticeAudience.ALL) {
            list = noticeRepository.findActiveNoticesForAudience(audience, today);
        } else {
            list = noticeRepository.findAllActiveNotices(today);
        }
        return list.stream().map(this::toNoticeDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<NoticeDto> getAllNotices() {
        return noticeRepository.findAll().stream()
                .map(this::toNoticeDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public NoticeDto getNoticeById(Long id) {
        Notice n = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found with id: " + id));
        return toNoticeDto(n);
    }

    @Transactional
    public NoticeDto createNotice(CreateNoticeDto dto, Long authorUserId, String username) {
        User author = null;
        if (authorUserId != null) {
            author = userRepository.findById(authorUserId).orElse(null);
        }
        if (author == null && username != null) {
            author = userRepository.findByUsername(username).orElse(null);
        }
        if (author == null) {
            author = userRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("No user found to assign as author"));
        }

        SchoolClass sc = null;
        if (dto.getClassId() != null) {
            sc = schoolClassRepository.findById(dto.getClassId()).orElse(null);
        }

        Notice notice = Notice.builder()
                .title(dto.getTitle())
                .content(dto.getContent())
                .category(dto.getCategory())
                .targetAudience(dto.getTargetAudience())
                .schoolClass(sc)
                .priority(dto.getPriority())
                .attachmentUrl(dto.getAttachmentUrl())
                .publishedAt(LocalDateTime.now())
                .expiresAt(dto.getExpiresAt())
                .active(true)
                .author(author)
                .createdBy(username)
                .build();

        notice = noticeRepository.save(notice);
        auditLogService.logEvent(author.getId(), "CREATE", "NOTICE", notice.getId().toString(), "SUCCESS",
                "Published notice " + notice.getTitle(), "system");

        return toNoticeDto(notice);
    }

    @Transactional
    public NoticeDto toggleNoticeStatus(Long id, boolean active, String username) {
        Notice n = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found with id: " + id));

        n.setActive(active);
        n.setUpdatedBy(username);
        n = noticeRepository.save(n);

        auditLogService.logEvent(null, "UPDATE_STATUS", "NOTICE", n.getId().toString(), "SUCCESS",
                "Toggled notice active status to " + active, "system");

        return toNoticeDto(n);
    }

    @Transactional(readOnly = true)
    public NoticeStatsDto getNoticeStats() {
        LocalDate today = LocalDate.now();
        List<Notice> activeList = noticeRepository.findAllActiveNotices(today);

        long urgent = activeList.stream().filter(n -> n.getPriority().name().equals("URGENT")).count();
        long academic = activeList.stream().filter(n -> n.getCategory() == NoticeCategory.ACADEMIC).count();
        long holiday = activeList.stream().filter(n -> n.getCategory() == NoticeCategory.HOLIDAY).count();

        return NoticeStatsDto.builder()
                .totalActive(activeList.size())
                .urgentCount(urgent)
                .academicCount(academic)
                .holidayCount(holiday)
                .build();
    }

    private NoticeDto toNoticeDto(Notice n) {
        return NoticeDto.builder()
                .id(n.getId())
                .title(n.getTitle())
                .content(n.getContent())
                .category(n.getCategory())
                .targetAudience(n.getTargetAudience())
                .classId(n.getSchoolClass() != null ? n.getSchoolClass().getId() : null)
                .className(n.getSchoolClass() != null ? n.getSchoolClass().getName() : "All Classes")
                .priority(n.getPriority())
                .attachmentUrl(n.getAttachmentUrl())
                .publishedAt(n.getPublishedAt())
                .expiresAt(n.getExpiresAt())
                .active(n.isActive())
                .authorId(n.getAuthor().getId())
                .authorName(n.getAuthor().getUsername())
                .build();
    }
}
