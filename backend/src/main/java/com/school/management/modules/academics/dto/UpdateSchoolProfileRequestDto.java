package com.school.management.modules.academics.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSchoolProfileRequestDto {

    @NotBlank(message = "School name is required")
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
}
