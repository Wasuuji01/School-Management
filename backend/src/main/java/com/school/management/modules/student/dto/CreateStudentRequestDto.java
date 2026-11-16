package com.school.management.modules.student.dto;

import com.school.management.modules.student.domain.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateStudentRequestDto {

    private String admissionNumber;
    private String rollNumber;

    @NotBlank(message = "First name is required")
    private String firstName;

    private String middleName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotNull(message = "Date of birth is required")
    private LocalDate dateOfBirth;

    @NotNull(message = "Gender is required")
    private Gender gender;

    private BloodGroup bloodGroup;

    @Builder.Default
    private StudentCategory category = StudentCategory.GENERAL;

    @Builder.Default
    private String motherTongue = "Hindi";

    private String aadhaarNumber;
    private String apaarId;
    private String penNumber;

    @NotNull(message = "Admission date is required")
    private LocalDate admissionDate;

    @NotNull(message = "Class ID is required")
    private Long classId;

    @NotNull(message = "Section ID is required")
    private Long sectionId;

    private Long academicYearId;

    @Builder.Default
    private StudentStatus status = StudentStatus.ACTIVE;

    private String emergencyContactName;
    private String emergencyContactPhone;
    private String medicalNotes;

    // Optional primary parent / guardian info during initial intake
    private String parentFirstName;
    private String parentLastName;
    private RelationType parentRelation;
    private String parentPhone;
    private String parentEmail;
    private String parentOccupation;
    private String parentAddress;
}
