package com.school.management.modules.finance.dto;

import com.school.management.modules.finance.domain.FeeStructure;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeStructureDto {
    private Long id;
    private Long academicYearId;
    private String academicYearName;
    private Long classId;
    private String className;
    private Long feeHeadId;
    private String feeHeadName;
    private String feeHeadCode;
    private String feePeriod;
    private BigDecimal amount;
    private LocalDate dueDate;

    public static FeeStructureDto fromEntity(FeeStructure fs) {
        return FeeStructureDto.builder()
                .id(fs.getId())
                .academicYearId(fs.getAcademicYear().getId())
                .academicYearName(fs.getAcademicYear().getName())
                .classId(fs.getSchoolClass().getId())
                .className(fs.getSchoolClass().getName())
                .feeHeadId(fs.getFeeHead().getId())
                .feeHeadName(fs.getFeeHead().getName())
                .feeHeadCode(fs.getFeeHead().getCode())
                .feePeriod(fs.getFeeHead().getFeePeriod().name())
                .amount(fs.getAmount())
                .dueDate(fs.getDueDate())
                .build();
    }
}
