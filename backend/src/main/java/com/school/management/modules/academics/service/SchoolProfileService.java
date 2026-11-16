package com.school.management.modules.academics.service;

import com.school.management.modules.academics.domain.SchoolProfile;
import com.school.management.modules.academics.dto.SchoolProfileDto;
import com.school.management.modules.academics.dto.UpdateSchoolProfileRequestDto;
import com.school.management.modules.academics.repository.SchoolProfileRepository;
import com.school.management.modules.audit.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SchoolProfileService {

    private final SchoolProfileRepository profileRepository;
    private final AuditLogService auditLogService;

    public SchoolProfileService(SchoolProfileRepository profileRepository,
                                AuditLogService auditLogService) {
        this.profileRepository = profileRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public SchoolProfileDto getSchoolProfile() {
        SchoolProfile profile = profileRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> SchoolProfile.builder()
                        .schoolName("Delhi Public School (Sample CBSE)")
                        .affiliationNumber("CBSE/AFF/2026/00123")
                        .schoolCode("CBSE-00123")
                        .board("CBSE")
                        .address("Sector 12, Institutional Area, R.K. Puram")
                        .city("New Delhi")
                        .state("Delhi")
                        .postalCode("110022")
                        .phone("+91-11-26170055")
                        .email("admin@school.internal")
                        .website("https://dps-sample.edu.in")
                        .principalName("Dr. S. K. Sharma")
                        .build());
        return SchoolProfileDto.fromEntity(profile);
    }

    @Transactional
    public SchoolProfileDto updateSchoolProfile(UpdateSchoolProfileRequestDto dto, String actorUsername) {
        SchoolProfile profile = profileRepository.findFirstByOrderByIdAsc()
                .orElseGet(SchoolProfile::new);

        profile.setSchoolName(dto.getSchoolName().trim());
        profile.setAffiliationNumber(dto.getAffiliationNumber());
        profile.setSchoolCode(dto.getSchoolCode());
        profile.setBoard(dto.getBoard() != null ? dto.getBoard() : "CBSE");
        profile.setAddress(dto.getAddress());
        profile.setCity(dto.getCity());
        profile.setState(dto.getState());
        profile.setPostalCode(dto.getPostalCode());
        profile.setPhone(dto.getPhone());
        profile.setEmail(dto.getEmail());
        profile.setWebsite(dto.getWebsite());
        profile.setLogoUrl(dto.getLogoUrl());
        profile.setPrincipalName(dto.getPrincipalName());

        SchoolProfile saved = profileRepository.save(profile);

        auditLogService.logEvent(
                null,
                "SCHOOL_PROFILE_UPDATE",
                "SCHOOL_PROFILE",
                String.valueOf(saved.getId()),
                "SUCCESS",
                "{\"schoolName\": \"" + saved.getSchoolName() + "\"}",
                null
        );

        return SchoolProfileDto.fromEntity(saved);
    }
}
