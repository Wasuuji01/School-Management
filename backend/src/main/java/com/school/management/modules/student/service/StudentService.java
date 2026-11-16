package com.school.management.modules.student.service;

import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.common.pagination.PaginationUtils;
import com.school.management.common.response.PagedResponse;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.student.domain.*;
import com.school.management.modules.student.dto.*;
import com.school.management.modules.student.repository.ParentRepository;
import com.school.management.modules.student.repository.StudentDocumentRepository;
import com.school.management.modules.student.repository.StudentParentRepository;
import com.school.management.modules.student.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final ParentRepository parentRepository;
    private final StudentParentRepository studentParentRepository;
    private final StudentDocumentRepository documentRepository;
    private final SchoolClassRepository classRepository;
    private final SectionRepository sectionRepository;
    private final AcademicYearRepository academicYearRepository;
    private final AuditLogService auditLogService;

    public StudentService(StudentRepository studentRepository,
                          ParentRepository parentRepository,
                          StudentParentRepository studentParentRepository,
                          StudentDocumentRepository documentRepository,
                          SchoolClassRepository classRepository,
                          SectionRepository sectionRepository,
                          AcademicYearRepository academicYearRepository,
                          AuditLogService auditLogService) {
        this.studentRepository = studentRepository;
        this.parentRepository = parentRepository;
        this.studentParentRepository = studentParentRepository;
        this.documentRepository = documentRepository;
        this.classRepository = classRepository;
        this.sectionRepository = sectionRepository;
        this.academicYearRepository = academicYearRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<StudentDto> searchStudents(Long classId, Long sectionId, StudentStatus status, String search, Pageable pageable) {
        Page<Student> page = studentRepository.searchStudents(classId, sectionId, status, search, pageable);
        return PaginationUtils.toPagedResponse(page.map(StudentDto::fromEntity));
    }

    @Transactional(readOnly = true)
    public StudentDto getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + id));
        return StudentDto.fromEntity(student);
    }

    @Transactional(readOnly = true)
    public StudentDetailDto getStudentDetail(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + id));
        return StudentDetailDto.fromEntity(student);
    }

    @Transactional
    public StudentDto enrollStudent(CreateStudentRequestDto dto, String actorUsername) {
        String admissionNumber = dto.getAdmissionNumber();
        if (admissionNumber == null || admissionNumber.isBlank()) {
            admissionNumber = "ADM-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        }

        if (studentRepository.existsByAdmissionNumber(admissionNumber)) {
            throw new DuplicateResourceException("Student already exists with admission number: " + admissionNumber);
        }

        SchoolClass schoolClass = classRepository.findById(dto.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + dto.getClassId()));

        Section section = sectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section not found with ID: " + dto.getSectionId()));

        AcademicYear academicYear;
        if (dto.getAcademicYearId() != null) {
            academicYear = academicYearRepository.findById(dto.getAcademicYearId())
                    .orElseThrow(() -> new ResourceNotFoundException("Academic year not found with ID: " + dto.getAcademicYearId()));
        } else {
            academicYear = academicYearRepository.findByIsCurrentTrue()
                    .orElseThrow(() -> new ResourceNotFoundException("No active academic year found for admission"));
        }

        Student student = Student.builder()
                .admissionNumber(admissionNumber)
                .rollNumber(dto.getRollNumber())
                .firstName(dto.getFirstName().trim())
                .middleName(dto.getMiddleName() != null ? dto.getMiddleName().trim() : null)
                .lastName(dto.getLastName().trim())
                .dateOfBirth(dto.getDateOfBirth())
                .gender(dto.getGender())
                .bloodGroup(dto.getBloodGroup())
                .category(dto.getCategory() != null ? dto.getCategory() : StudentCategory.GENERAL)
                .motherTongue(dto.getMotherTongue() != null ? dto.getMotherTongue().trim() : "Hindi")
                .aadhaarNumber(dto.getAadhaarNumber())
                .apaarId(dto.getApaarId())
                .penNumber(dto.getPenNumber())
                .admissionDate(dto.getAdmissionDate() != null ? dto.getAdmissionDate() : LocalDate.now())
                .schoolClass(schoolClass)
                .section(section)
                .academicYear(academicYear)
                .status(dto.getStatus() != null ? dto.getStatus() : StudentStatus.ACTIVE)
                .emergencyContactName(dto.getEmergencyContactName())
                .emergencyContactPhone(dto.getEmergencyContactPhone())
                .medicalNotes(dto.getMedicalNotes())
                .createdBy(actorUsername)
                .build();

        Student saved = studentRepository.save(student);

        // Optional Guardian Registration
        if (dto.getParentFirstName() != null && !dto.getParentFirstName().isBlank() && dto.getParentPhone() != null) {
            Parent parent = parentRepository.findByPhone(dto.getParentPhone())
                    .orElseGet(() -> {
                        Parent p = Parent.builder()
                                .firstName(dto.getParentFirstName().trim())
                                .lastName(dto.getParentLastName() != null ? dto.getParentLastName().trim() : saved.getLastName())
                                .relationType(dto.getParentRelation() != null ? dto.getParentRelation() : RelationType.FATHER)
                                .phone(dto.getParentPhone().trim())
                                .email(dto.getParentEmail())
                                .occupation(dto.getParentOccupation())
                                .address(dto.getParentAddress())
                                .createdBy(actorUsername)
                                .build();
                        return parentRepository.save(p);
                    });

            StudentParent sp = StudentParent.builder()
                    .student(saved)
                    .parent(parent)
                    .primaryContact(true)
                    .build();
            studentParentRepository.save(sp);
        }

        auditLogService.logEvent(
                null,
                "STUDENT_ENROLL",
                "STUDENT",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"admissionNumber\": \"" + saved.getAdmissionNumber() + "\", \"name\": \"" + saved.getFullName() + "\"}",
                null
        );

        return StudentDto.fromEntity(saved);
    }

    @Transactional
    public StudentDto updateStudent(Long id, UpdateStudentRequestDto dto, String actorUsername) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + id));

        if (dto.getFirstName() != null) student.setFirstName(dto.getFirstName().trim());
        if (dto.getMiddleName() != null) student.setMiddleName(dto.getMiddleName().trim());
        if (dto.getLastName() != null) student.setLastName(dto.getLastName().trim());
        if (dto.getRollNumber() != null) student.setRollNumber(dto.getRollNumber().trim());
        if (dto.getBloodGroup() != null) student.setBloodGroup(dto.getBloodGroup());
        if (dto.getCategory() != null) student.setCategory(dto.getCategory());
        if (dto.getMotherTongue() != null) student.setMotherTongue(dto.getMotherTongue());
        if (dto.getAadhaarNumber() != null) student.setAadhaarNumber(dto.getAadhaarNumber());
        if (dto.getApaarId() != null) student.setApaarId(dto.getApaarId());
        if (dto.getPenNumber() != null) student.setPenNumber(dto.getPenNumber());
        if (dto.getEmergencyContactName() != null) student.setEmergencyContactName(dto.getEmergencyContactName());
        if (dto.getEmergencyContactPhone() != null) student.setEmergencyContactPhone(dto.getEmergencyContactPhone());
        if (dto.getMedicalNotes() != null) student.setMedicalNotes(dto.getMedicalNotes());
        if (dto.getStatus() != null) student.setStatus(dto.getStatus());

        if (dto.getClassId() != null) {
            SchoolClass cls = classRepository.findById(dto.getClassId())
                    .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + dto.getClassId()));
            student.setSchoolClass(cls);
        }

        if (dto.getSectionId() != null) {
            Section sec = sectionRepository.findById(dto.getSectionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Section not found with ID: " + dto.getSectionId()));
            student.setSection(sec);
        }

        student.setUpdatedBy(actorUsername);
        Student updated = studentRepository.save(student);

        return StudentDto.fromEntity(updated);
    }

    @Transactional
    public StudentDocumentDto addDocument(Long studentId, DocumentType type, String docNum, String fileUrl, String actorUsername) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));

        StudentDocument doc = StudentDocument.builder()
                .student(student)
                .documentType(type)
                .documentNumber(docNum)
                .fileUrl(fileUrl)
                .verified(false)
                .build();

        StudentDocument saved = documentRepository.save(doc);
        return StudentDocumentDto.fromEntity(saved);
    }
}
