package com.school.management.modules.staff.dto;

import com.school.management.modules.staff.domain.Department;
import com.school.management.modules.staff.domain.EmploymentType;
import com.school.management.modules.staff.domain.StaffStatus;
import com.school.management.modules.student.domain.Gender;
import jakarta.validation.constraints.Email;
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
public class CreateStaffRequestDto {

    private String employeeCode;

    @NotBlank(message = "First name is required")
    private String firstName;

    private String middleName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotNull(message = "Gender is required")
    private Gender gender;

    @NotNull(message = "Date of birth is required")
    private LocalDate dateOfBirth;

    @NotBlank(message = "Designation is required (e.g. PGT Mathematics)")
    private String designation;

    @NotNull(message = "Department is required")
    private Department department;

    @Builder.Default
    private EmploymentType employmentType = EmploymentType.PERMANENT;

    private String qualification;

    @NotNull(message = "Date of joining is required")
    private LocalDate dateOfJoining;

    @NotBlank(message = "Phone number is required")
    private String phone;

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String email;

    private String panNumber;
    private String aadhaarNumber;

    @Builder.Default
    private StaffStatus status = StaffStatus.ACTIVE;

    private Long userId;
}
