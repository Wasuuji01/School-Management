package com.school.management.modules.student.dto;

import com.school.management.modules.student.domain.DocumentType;
import com.school.management.modules.student.domain.StudentDocument;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDocumentDto {
    private Long id;
    private Long studentId;
    private DocumentType documentType;
    private String documentNumber;
    private String fileUrl;
    private boolean verified;
    private String verifiedBy;
    private LocalDateTime verifiedAt;
    private LocalDateTime createdAt;

    public static StudentDocumentDto fromEntity(StudentDocument doc) {
        return StudentDocumentDto.builder()
                .id(doc.getId())
                .studentId(doc.getStudent() != null ? doc.getStudent().getId() : null)
                .documentType(doc.getDocumentType())
                .documentNumber(doc.getDocumentNumber())
                .fileUrl(doc.getFileUrl())
                .verified(doc.isVerified())
                .verifiedBy(doc.getVerifiedBy())
                .verifiedAt(doc.getVerifiedAt())
                .createdAt(doc.getCreatedAt())
                .build();
    }
}
