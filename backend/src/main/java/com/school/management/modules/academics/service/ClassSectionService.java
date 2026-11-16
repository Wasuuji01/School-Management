package com.school.management.modules.academics.service;

import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.Room;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.dto.*;
import com.school.management.modules.academics.repository.RoomRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClassSectionService {

    private final SchoolClassRepository classRepository;
    private final SectionRepository sectionRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public ClassSectionService(SchoolClassRepository classRepository,
                               SectionRepository sectionRepository,
                               RoomRepository roomRepository,
                               UserRepository userRepository,
                               AuditLogService auditLogService) {
        this.classRepository = classRepository;
        this.sectionRepository = sectionRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<ClassDto> getAllClasses() {
        return classRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(ClassDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ClassDto getClassById(Long id) {
        SchoolClass schoolClass = classRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + id));
        return ClassDto.fromEntity(schoolClass);
    }

    @Transactional
    public ClassDto createClass(CreateClassRequestDto dto, String actorUsername) {
        if (classRepository.existsByName(dto.getName())) {
            throw new DuplicateResourceException("Class already exists with name: " + dto.getName());
        }

        SchoolClass schoolClass = SchoolClass.builder()
                .name(dto.getName())
                .numericGrade(dto.getNumericGrade())
                .stage(dto.getStage())
                .displayOrder(dto.getDisplayOrder())
                .createdBy(actorUsername)
                .build();

        SchoolClass saved = classRepository.save(schoolClass);

        auditLogService.logEvent(
                null,
                "CLASS_CREATE",
                "CLASS",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"name\": \"" + saved.getName() + "\", \"grade\": " + saved.getNumericGrade() + "}",
                null
        );

        return ClassDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<SectionDto> getSectionsByClass(Long classId) {
        if (!classRepository.existsById(classId)) {
            throw new ResourceNotFoundException("Class not found with ID: " + classId);
        }
        return sectionRepository.findBySchoolClassIdOrderByNameAsc(classId).stream()
                .map(SectionDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public SectionDto createSection(CreateSectionRequestDto dto, String actorUsername) {
        SchoolClass schoolClass = classRepository.findById(dto.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + dto.getClassId()));

        if (sectionRepository.existsBySchoolClassIdAndName(dto.getClassId(), dto.getName())) {
            throw new DuplicateResourceException("Section '" + dto.getName() + "' already exists in " + schoolClass.getName());
        }

        Room room = null;
        if (dto.getRoomId() != null) {
            room = roomRepository.findById(dto.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + dto.getRoomId()));
        }

        User classTeacher = null;
        if (dto.getClassTeacherId() != null) {
            classTeacher = userRepository.findById(dto.getClassTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with ID: " + dto.getClassTeacherId()));
        }

        Section section = Section.builder()
                .schoolClass(schoolClass)
                .name(dto.getName())
                .maxCapacity(dto.getMaxCapacity() != null ? dto.getMaxCapacity() : 40)
                .room(room)
                .classTeacher(classTeacher)
                .createdBy(actorUsername)
                .build();

        Section saved = sectionRepository.save(section);

        auditLogService.logEvent(
                null,
                "SECTION_CREATE",
                "SECTION",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"class\": \"" + schoolClass.getName() + "\", \"section\": \"" + saved.getName() + "\"}",
                null
        );

        return SectionDto.fromEntity(saved);
    }

    @Transactional
    public SectionDto updateSection(Long sectionId, UpdateSectionRequestDto dto, String actorUsername) {
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found with ID: " + sectionId));

        if (dto.getName() != null && !dto.getName().equals(section.getName())) {
            if (sectionRepository.existsBySchoolClassIdAndName(section.getSchoolClass().getId(), dto.getName())) {
                throw new DuplicateResourceException("Section '" + dto.getName() + "' already exists in this class");
            }
            section.setName(dto.getName());
        }

        if (dto.getMaxCapacity() != null) {
            section.setMaxCapacity(dto.getMaxCapacity());
        }

        if (dto.getRoomId() != null) {
            Room room = roomRepository.findById(dto.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + dto.getRoomId()));
            section.setRoom(room);
        }

        if (dto.getClassTeacherId() != null) {
            User teacher = userRepository.findById(dto.getClassTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with ID: " + dto.getClassTeacherId()));
            section.setClassTeacher(teacher);
        }

        section.setUpdatedBy(actorUsername);
        Section updated = sectionRepository.save(section);

        return SectionDto.fromEntity(updated);
    }
}
