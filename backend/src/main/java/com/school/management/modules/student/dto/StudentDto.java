package com.school.management.modules.student.dto;

import com.school.management.modules.student.domain.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDto {
    private Long id;
    private String admissionNumber;
    private String rollNumber;
    private String firstName;
    private String middleName;
    private String lastName;
    private String fullName;
    private LocalDate dateOfBirth;
    private Gender gender;
    private BloodGroup bloodGroup;
    private StudentCategory category;
    private String motherTongue;
    private String aadhaarNumber;
    private String apaarId;
    private String penNumber;
    private LocalDate admissionDate;
    private Long classId;
    private String className;
    private Long sectionId;
    private String sectionName;
    private Long academicYearId;
    private String academicYearName;
    private StudentStatus status;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static StudentDto fromEntity(Student s) {
        return StudentDto.builder()
                .id(s.getId())
                .admissionNumber(s.getAdmissionNumber())
                .rollNumber(s.getRollNumber())
                .firstName(s.getFirstName())
                .middleName(s.getMiddleName())
                .lastName(s.getLastName())
                .fullName(s.getFullName())
                .dateOfBirth(s.getDateOfBirth())
                .gender(s.getGender())
                .bloodGroup(s.getBloodGroup())
                .category(s.getCategory())
                .motherTongue(s.getMotherTongue())
                .aadhaarNumber(s.getAadhaarNumber())
                .apaarId(s.getApaarId())
                .penNumber(s.getPenNumber())
                .admissionDate(s.getAdmissionDate())
                .classId(s.getSchoolClass() != null ? s.getSchoolClass().getId() : null)
                .className(s.getSchoolClass() != null ? s.getSchoolClass().getName() : null)
                .sectionId(s.getSection() != null ? s.getSection().getId() : null)
                .sectionName(s.getSection() != null ? s.getSection().getName() : null)
                .academicYearId(s.getAcademicYear() != null ? s.getAcademicYear().getId() : null)
                .academicYearName(s.getAcademicYear() != null ? s.getAcademicYear().getName() : null)
                .status(s.getStatus())
                .emergencyContactName(s.getEmergencyContactName())
                .emergencyContactPhone(s.getEmergencyContactPhone())
                .createdAt(s.getCreatedAt())
                .updatedAt(s.getUpdatedAt())
                .build();
    }
}
