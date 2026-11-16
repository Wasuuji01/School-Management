package com.school.management.modules.academics.service;

import com.school.management.common.exception.BusinessRuleException;
import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.AcademicYearStatus;
import com.school.management.modules.academics.dto.AcademicYearDto;
import com.school.management.modules.academics.dto.CreateAcademicYearRequestDto;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.audit.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AcademicYearService {

    private final AcademicYearRepository academicYearRepository;
    private final AuditLogService auditLogService;

    public AcademicYearService(AcademicYearRepository academicYearRepository,
                               AuditLogService auditLogService) {
        this.academicYearRepository = academicYearRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<AcademicYearDto> getAllAcademicYears() {
        return academicYearRepository.findAll().stream()
                .map(AcademicYearDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AcademicYearDto getCurrentAcademicYear() {
        AcademicYear current = academicYearRepository.findByIsCurrentTrue()
                .orElseThrow(() -> new ResourceNotFoundException("No active academic year is currently set"));
        return AcademicYearDto.fromEntity(current);
    }

    @Transactional(readOnly = true)
    public AcademicYearDto getAcademicYearById(Long id) {
        AcademicYear year = academicYearRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found with ID: " + id));
        return AcademicYearDto.fromEntity(year);
    }

    @Transactional
    public AcademicYearDto createAcademicYear(CreateAcademicYearRequestDto dto, String actorUsername) {
        if (dto.getStartDate().isAfter(dto.getEndDate())) {
            throw new BusinessRuleException("Academic year start date must precede end date");
        }

        if (academicYearRepository.existsByName(dto.getName())) {
            throw new DuplicateResourceException("Academic year already exists with name: " + dto.getName());
        }

        if (dto.isCurrent()) {
            academicYearRepository.findByIsCurrentTrue().ifPresent(prev -> {
                prev.setCurrent(false);
                academicYearRepository.save(prev);
            });
        }

        AcademicYear year = AcademicYear.builder()
                .name(dto.getName())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .isCurrent(dto.isCurrent())
                .status(dto.getStatus() != null ? dto.getStatus() : AcademicYearStatus.ACTIVE)
                .createdBy(actorUsername)
                .build();

        AcademicYear saved = academicYearRepository.save(year);

        auditLogService.logEvent(
                null,
                "ACADEMIC_YEAR_CREATE",
                "ACADEMIC_YEAR",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"name\": \"" + saved.getName() + "\", \"isCurrent\": " + saved.isCurrent() + "}",
                null
        );

        return AcademicYearDto.fromEntity(saved);
    }

    @Transactional
    public AcademicYearDto setCurrentAcademicYear(Long id, String actorUsername) {
        AcademicYear targetYear = academicYearRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found with ID: " + id));

        if (targetYear.isCurrent()) {
            return AcademicYearDto.fromEntity(targetYear);
        }

        // Deactivate existing current year
        academicYearRepository.findByIsCurrentTrue().ifPresent(current -> {
            current.setCurrent(false);
            academicYearRepository.save(current);
        });

        targetYear.setCurrent(true);
        targetYear.setStatus(AcademicYearStatus.ACTIVE);
        targetYear.setUpdatedBy(actorUsername);

        AcademicYear updated = academicYearRepository.save(targetYear);

        auditLogService.logEvent(
                null,
                "ACADEMIC_YEAR_ACTIVATE",
                "ACADEMIC_YEAR",
                String.valueOf(updated.getId()),
                "SUCCESS",
                "{\"activeSession\": \"" + updated.getName() + "\"}",
                null
        );

        return AcademicYearDto.fromEntity(updated);
    }
}
