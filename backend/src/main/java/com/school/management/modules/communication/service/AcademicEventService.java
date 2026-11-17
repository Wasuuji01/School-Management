package com.school.management.modules.communication.service;

import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.communication.domain.AcademicEvent;
import com.school.management.modules.communication.dto.AcademicEventDto;
import com.school.management.modules.communication.dto.CreateAcademicEventDto;
import com.school.management.modules.communication.repository.AcademicEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AcademicEventService {

    private final AcademicEventRepository academicEventRepository;
    private final AcademicYearRepository academicYearRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<AcademicEventDto> getEventsByAcademicYear(Long academicYearId) {
        return academicEventRepository.findByAcademicYearIdOrderByStartDateAsc(academicYearId)
                .stream().map(this::toEventDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AcademicEventDto> getEventsInMonth(Long academicYearId, LocalDate startDate, LocalDate endDate) {
        return academicEventRepository.findEventsInDateRange(academicYearId, startDate, endDate)
                .stream().map(this::toEventDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AcademicEventDto> getHolidays(Long academicYearId) {
        return academicEventRepository.findByAcademicYearIdAndHolidayTrueOrderByStartDateAsc(academicYearId)
                .stream().map(this::toEventDto).collect(Collectors.toList());
    }

    @Transactional
    public AcademicEventDto createEvent(CreateAcademicEventDto dto, String username) {
        AcademicYear year = academicYearRepository.findById(dto.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found with id: " + dto.getAcademicYearId()));

        AcademicEvent event = AcademicEvent.builder()
                .academicYear(year)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .eventType(dto.getEventType())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .holiday(dto.isHoliday())
                .createdBy(username)
                .build();

        event = academicEventRepository.save(event);
        auditLogService.logEvent(null, "CREATE", "ACADEMIC_EVENT", event.getId().toString(), "SUCCESS",
                "Created event " + event.getTitle(), "system");

        return toEventDto(event);
    }

    @Transactional
    public void deleteEvent(Long id, String username) {
        AcademicEvent event = academicEventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));

        academicEventRepository.delete(event);
        auditLogService.logEvent(null, "DELETE", "ACADEMIC_EVENT", id.toString(), "SUCCESS",
                "Deleted event " + event.getTitle(), "system");
    }

    private AcademicEventDto toEventDto(AcademicEvent e) {
        return AcademicEventDto.builder()
                .id(e.getId())
                .academicYearId(e.getAcademicYear().getId())
                .academicYearName(e.getAcademicYear().getName())
                .title(e.getTitle())
                .description(e.getDescription())
                .eventType(e.getEventType())
                .startDate(e.getStartDate())
                .endDate(e.getEndDate())
                .holiday(e.isHoliday())
                .build();
    }
}
