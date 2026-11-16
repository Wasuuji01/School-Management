package com.school.management.modules.student.dto;

import com.school.management.modules.student.domain.BloodGroup;
import com.school.management.modules.student.domain.StudentCategory;
import com.school.management.modules.student.domain.StudentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateStudentRequestDto {
    private String rollNumber;
    private String firstName;
    private String middleName;
    private String lastName;
    private BloodGroup bloodGroup;
    private StudentCategory category;
    private String motherTongue;
    private String aadhaarNumber;
    private String apaarId;
    private String penNumber;
    private Long classId;
    private Long sectionId;
    private StudentStatus status;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String medicalNotes;
}
