package com.school.management.modules.student.dto;

import com.school.management.modules.student.domain.Parent;
import com.school.management.modules.student.domain.RelationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParentDto {
    private Long id;
    private String firstName;
    private String lastName;
    private String fullName;
    private RelationType relationType;
    private String occupation;
    private BigDecimal annualIncome;
    private String phone;
    private String email;
    private String address;

    public static ParentDto fromEntity(Parent p) {
        return ParentDto.builder()
                .id(p.getId())
                .firstName(p.getFirstName())
                .lastName(p.getLastName())
                .fullName(p.getFullName())
                .relationType(p.getRelationType())
                .occupation(p.getOccupation())
                .annualIncome(p.getAnnualIncome())
                .phone(p.getPhone())
                .email(p.getEmail())
                .address(p.getAddress())
                .build();
    }
}
