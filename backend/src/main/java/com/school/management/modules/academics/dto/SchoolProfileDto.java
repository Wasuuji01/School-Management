package com.school.management.modules.academics.dto;

import com.school.management.modules.academics.domain.SchoolProfile;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SchoolProfileDto {
    private Long id;
    private String schoolName;
    private String affiliationNumber;
    private String schoolCode;
    private String board;
    private String address;
    private String city;
    private String state;
    private String postalCode;
    private String phone;
    private String email;
    private String website;
    private String logoUrl;
    private String principalName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static SchoolProfileDto fromEntity(SchoolProfile p) {
        return SchoolProfileDto.builder()
                .id(p.getId())
                .schoolName(p.getSchoolName())
                .affiliationNumber(p.getAffiliationNumber())
                .schoolCode(p.getSchoolCode())
                .board(p.getBoard())
                .address(p.getAddress())
                .city(p.getCity())
                .state(p.getState())
                .postalCode(p.getPostalCode())
                .phone(p.getPhone())
                .email(p.getEmail())
                .website(p.getWebsite())
                .logoUrl(p.getLogoUrl())
                .principalName(p.getPrincipalName())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }
}
