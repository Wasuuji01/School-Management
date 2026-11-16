package com.school.management.modules.staff.dto;

import com.school.management.modules.staff.domain.Department;
import com.school.management.modules.staff.domain.EmploymentType;
import com.school.management.modules.staff.domain.Staff;
import com.school.management.modules.staff.domain.StaffStatus;
import com.school.management.modules.student.domain.Gender;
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
public class StaffDto {
    private Long id;
    private String employeeCode;
    private String firstName;
    private String middleName;
    private String lastName;
    private String fullName;
    private Gender gender;
    private LocalDate dateOfBirth;
    private String designation;
    private Department department;
    private EmploymentType employmentType;
    private String qualification;
    private LocalDate dateOfJoining;
    private String phone;
    private String email;
    private String panNumber;
    private String aadhaarNumber;
    private StaffStatus status;
    private Long userId;
    private String username;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static StaffDto fromEntity(Staff s) {
        return StaffDto.builder()
                .id(s.getId())
                .employeeCode(s.getEmployeeCode())
                .firstName(s.getFirstName())
                .middleName(s.getMiddleName())
                .lastName(s.getLastName())
                .fullName(s.getFullName())
                .gender(s.getGender())
                .dateOfBirth(s.getDateOfBirth())
                .designation(s.getDesignation())
                .department(s.getDepartment())
                .employmentType(s.getEmploymentType())
                .qualification(s.getQualification())
                .dateOfJoining(s.getDateOfJoining())
                .phone(s.getPhone())
                .email(s.getEmail())
                .panNumber(s.getPanNumber())
                .aadhaarNumber(s.getAadhaarNumber())
                .status(s.getStatus())
                .userId(s.getUser() != null ? s.getUser().getId() : null)
                .username(s.getUser() != null ? s.getUser().getUsername() : null)
                .createdAt(s.getCreatedAt())
                .updatedAt(s.getUpdatedAt())
                .build();
    }
}
