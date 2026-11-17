package com.school.management.modules.examination.dto;

import com.school.management.modules.examination.domain.ResultStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CBSEFullReportCardDto {

    // School Profile
    private String schoolName;
    private String affiliationNumber;
    private String schoolCode;
    private String board;
    private String schoolAddress;
    private String schoolEmail;
    private String schoolPhone;
    private String schoolLogoUrl;

    // Academic & Term
    private String academicYearName;
    private String examTermName;
    private String examTermCode;

    // Student Particulars
    private Long studentId;
    private String studentName;
    private String admissionNumber;
    private Integer rollNumber;
    private String className;
    private String sectionName;
    private String apaarId;
    private String pen;
    private LocalDate dateOfBirth;
    private String motherName;
    private String fatherName;

    // Scholastic Performance
    private List<SubjectMarksheetItemDto> scholasticResults;

    // Cumulative Totals
    private BigDecimal totalMarksObtained;
    private BigDecimal maxPossibleMarks;
    private BigDecimal overallPercentage;
    private String overallGrade;
    private BigDecimal cgpa;
    private Integer classRank;

    // Co-Scholastic Performance
    private List<StudentCoscholasticGradeDto> coscholasticResults;

    // Attendance
    private Integer attendanceDaysPresent;
    private Integer totalWorkingDays;
    private BigDecimal attendancePercentage;

    // Teacher & Result Status
    private String classTeacherRemarks;
    private ResultStatus resultStatus;
    private boolean published;
    private LocalDateTime publishedAt;
}
