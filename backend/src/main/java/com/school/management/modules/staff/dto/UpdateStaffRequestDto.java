package com.school.management.modules.staff.dto;

import com.school.management.modules.staff.domain.Department;
import com.school.management.modules.staff.domain.EmploymentType;
import com.school.management.modules.staff.domain.StaffStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateStaffRequestDto {
    private String firstName;
    private String middleName;
    private String lastName;
    private String designation;
    private Department department;
    private EmploymentType employmentType;
    private String qualification;
    private String phone;
    private String email;
    private String panNumber;
    private String aadhaarNumber;
    private StaffStatus status;
    private Long userId;
}
