package com.school.management.modules.staff.service;

import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.common.pagination.PaginationUtils;
import com.school.management.common.response.PagedResponse;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.domain.Subject;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.academics.repository.SubjectRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.repository.UserRepository;
import com.school.management.modules.staff.domain.*;
import com.school.management.modules.staff.dto.*;
import com.school.management.modules.staff.repository.StaffRepository;
import com.school.management.modules.staff.repository.TeacherAllocationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class StaffService {

    private final StaffRepository staffRepository;
    private final TeacherAllocationRepository allocationRepository;
    private final SchoolClassRepository classRepository;
    private final SectionRepository sectionRepository;
    private final SubjectRepository subjectRepository;
    private final AcademicYearRepository academicYearRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public StaffService(StaffRepository staffRepository,
                        TeacherAllocationRepository allocationRepository,
                        SchoolClassRepository classRepository,
                        SectionRepository sectionRepository,
                        SubjectRepository subjectRepository,
                        AcademicYearRepository academicYearRepository,
                        UserRepository userRepository,
                        AuditLogService auditLogService) {
        this.staffRepository = staffRepository;
        this.allocationRepository = allocationRepository;
        this.classRepository = classRepository;
        this.sectionRepository = sectionRepository;
        this.subjectRepository = subjectRepository;
        this.academicYearRepository = academicYearRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<StaffDto> searchStaff(Department department, StaffStatus status, String search, Pageable pageable) {
        Page<Staff> page = staffRepository.searchStaff(department, status, search, pageable);
        return PaginationUtils.toPagedResponse(page.map(StaffDto::fromEntity));
    }

    @Transactional(readOnly = true)
    public StaffDto getStaffById(Long id) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found with ID: " + id));
        return StaffDto.fromEntity(staff);
    }

    @Transactional
    public StaffDto createStaff(CreateStaffRequestDto dto, String actorUsername) {
        String empCode = dto.getEmployeeCode();
        if (empCode == null || empCode.isBlank()) {
            empCode = "EMP-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        }

        if (staffRepository.existsByEmployeeCode(empCode)) {
            throw new DuplicateResourceException("Staff member already exists with employee code: " + empCode);
        }

        if (staffRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Staff member already exists with email: " + dto.getEmail());
        }

        User user = null;
        if (dto.getUserId() != null) {
            user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + dto.getUserId()));
        }

        Staff staff = Staff.builder()
                .employeeCode(empCode)
                .firstName(dto.getFirstName().trim())
                .middleName(dto.getMiddleName() != null ? dto.getMiddleName().trim() : null)
                .lastName(dto.getLastName().trim())
                .gender(dto.getGender())
                .dateOfBirth(dto.getDateOfBirth())
                .designation(dto.getDesignation().trim())
                .department(dto.getDepartment())
                .employmentType(dto.getEmploymentType() != null ? dto.getEmploymentType() : EmploymentType.PERMANENT)
                .qualification(dto.getQualification())
                .dateOfJoining(dto.getDateOfJoining())
                .phone(dto.getPhone().trim())
                .email(dto.getEmail().trim().toLowerCase())
                .panNumber(dto.getPanNumber())
                .aadhaarNumber(dto.getAadhaarNumber())
                .status(dto.getStatus() != null ? dto.getStatus() : StaffStatus.ACTIVE)
                .user(user)
                .createdBy(actorUsername)
                .build();

        Staff saved = staffRepository.save(staff);

        auditLogService.logEvent(
                null,
                "STAFF_CREATE",
                "STAFF",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"employeeCode\": \"" + saved.getEmployeeCode() + "\", \"name\": \"" + saved.getFullName() + "\"}",
                null
        );

        return StaffDto.fromEntity(saved);
    }

    @Transactional
    public StaffDto updateStaff(Long id, UpdateStaffRequestDto dto, String actorUsername) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found with ID: " + id));

        if (dto.getFirstName() != null) staff.setFirstName(dto.getFirstName().trim());
        if (dto.getMiddleName() != null) staff.setMiddleName(dto.getMiddleName().trim());
        if (dto.getLastName() != null) staff.setLastName(dto.getLastName().trim());
        if (dto.getDesignation() != null) staff.setDesignation(dto.getDesignation().trim());
        if (dto.getDepartment() != null) staff.setDepartment(dto.getDepartment());
        if (dto.getEmploymentType() != null) staff.setEmploymentType(dto.getEmploymentType());
        if (dto.getQualification() != null) staff.setQualification(dto.getQualification());
        if (dto.getPhone() != null) staff.setPhone(dto.getPhone().trim());
        if (dto.getEmail() != null) staff.setEmail(dto.getEmail().trim().toLowerCase());
        if (dto.getPanNumber() != null) staff.setPanNumber(dto.getPanNumber());
        if (dto.getAadhaarNumber() != null) staff.setAadhaarNumber(dto.getAadhaarNumber());
        if (dto.getStatus() != null) staff.setStatus(dto.getStatus());

        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + dto.getUserId()));
            staff.setUser(user);
        }

        staff.setUpdatedBy(actorUsername);
        Staff updated = staffRepository.save(staff);

        return StaffDto.fromEntity(updated);
    }

    @Transactional
    public TeacherAllocationDto allocateTeacher(CreateTeacherAllocationDto dto, String actorUsername) {
        Staff staff = staffRepository.findById(dto.getStaffId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with ID: " + dto.getStaffId()));

        SchoolClass schoolClass = classRepository.findById(dto.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + dto.getClassId()));

        Section section = sectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section not found with ID: " + dto.getSectionId()));

        Subject subject = null;
        if (dto.getSubjectId() != null) {
            subject = subjectRepository.findById(dto.getSubjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subject not found with ID: " + dto.getSubjectId()));
        }

        AcademicYear academicYear;
        if (dto.getAcademicYearId() != null) {
            academicYear = academicYearRepository.findById(dto.getAcademicYearId())
                    .orElseThrow(() -> new ResourceNotFoundException("Academic year not found with ID: " + dto.getAcademicYearId()));
        } else {
            academicYear = academicYearRepository.findByIsCurrentTrue()
                    .orElseThrow(() -> new ResourceNotFoundException("No active academic year found for teacher allocation"));
        }

        if (subject != null && allocationRepository.existsByStaffIdAndSchoolClassIdAndSectionIdAndSubjectIdAndAcademicYearId(
                dto.getStaffId(), dto.getClassId(), dto.getSectionId(), dto.getSubjectId(), academicYear.getId())) {
            throw new DuplicateResourceException("Teacher is already allocated to this class, section, and subject");
        }

        TeacherAllocation allocation = TeacherAllocation.builder()
                .staff(staff)
                .schoolClass(schoolClass)
                .section(section)
                .subject(subject)
                .academicYear(academicYear)
                .classTeacher(dto.isClassTeacher())
                .createdBy(actorUsername)
                .build();

        TeacherAllocation saved = allocationRepository.save(allocation);

        // If allocated as class teacher, also update section record
        if (dto.isClassTeacher() && staff.getUser() != null) {
            section.setClassTeacher(staff.getUser());
            sectionRepository.save(section);
        }

        return TeacherAllocationDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<TeacherAllocationDto> getTeacherAllocations(Long staffId) {
        if (!staffRepository.existsById(staffId)) {
            throw new ResourceNotFoundException("Staff member not found with ID: " + staffId);
        }
        return allocationRepository.findByStaffId(staffId).stream()
                .map(TeacherAllocationDto::fromEntity)
                .collect(Collectors.toList());
    }
}
