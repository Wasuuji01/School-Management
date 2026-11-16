package com.school.management.modules.academics.service;

import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.ClassSubject;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Subject;
import com.school.management.modules.academics.dto.*;
import com.school.management.modules.academics.repository.ClassSubjectRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SubjectRepository;
import com.school.management.modules.audit.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final SchoolClassRepository classRepository;
    private final ClassSubjectRepository classSubjectRepository;
    private final AuditLogService auditLogService;

    public SubjectService(SubjectRepository subjectRepository,
                          SchoolClassRepository classRepository,
                          ClassSubjectRepository classSubjectRepository,
                          AuditLogService auditLogService) {
        this.subjectRepository = subjectRepository;
        this.classRepository = classRepository;
        this.classSubjectRepository = classSubjectRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<SubjectDto> getAllSubjects() {
        return subjectRepository.findAllByOrderByNameAsc().stream()
                .map(SubjectDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SubjectDto getSubjectById(Long id) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with ID: " + id));
        return SubjectDto.fromEntity(subject);
    }

    @Transactional
    public SubjectDto createSubject(CreateSubjectRequestDto dto, String actorUsername) {
        if (subjectRepository.existsByCode(dto.getCode())) {
            throw new DuplicateResourceException("Subject already exists with code: " + dto.getCode());
        }

        Subject subject = Subject.builder()
                .code(dto.getCode().toUpperCase().trim())
                .name(dto.getName().trim())
                .subjectType(dto.getSubjectType())
                .elective(dto.isElective())
                .createdBy(actorUsername)
                .build();

        Subject saved = subjectRepository.save(subject);

        auditLogService.logEvent(
                null,
                "SUBJECT_CREATE",
                "SUBJECT",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"code\": \"" + saved.getCode() + "\", \"name\": \"" + saved.getName() + "\"}",
                null
        );

        return SubjectDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<ClassSubjectDto> getClassSubjects(Long classId) {
        if (!classRepository.existsById(classId)) {
            throw new ResourceNotFoundException("Class not found with ID: " + classId);
        }
        return classSubjectRepository.findBySchoolClassId(classId).stream()
                .map(ClassSubjectDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public ClassSubjectDto assignSubjectToClass(Long classId, AssignClassSubjectRequestDto dto) {
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + classId));

        Subject subject = subjectRepository.findById(dto.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with ID: " + dto.getSubjectId()));

        if (classSubjectRepository.existsBySchoolClassIdAndSubjectId(classId, dto.getSubjectId())) {
            throw new DuplicateResourceException("Subject '" + subject.getName() + "' is already assigned to " + schoolClass.getName());
        }

        ClassSubject classSubject = ClassSubject.builder()
                .schoolClass(schoolClass)
                .subject(subject)
                .compulsory(dto.isCompulsory())
                .weeklyPeriods(dto.getWeeklyPeriods() != null ? dto.getWeeklyPeriods() : 5)
                .credits(dto.getCredits() != null ? dto.getCredits() : 100)
                .build();

        ClassSubject saved = classSubjectRepository.save(classSubject);

        return ClassSubjectDto.fromEntity(saved);
    }

    @Transactional
    public void removeSubjectFromClass(Long classId, Long subjectId) {
        ClassSubject classSubject = classSubjectRepository.findBySchoolClassIdAndSubjectId(classId, subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject assignment not found for class: " + classId + ", subject: " + subjectId));

        classSubjectRepository.delete(classSubject);
    }
}
