package com.school.management.modules.examination.domain;

import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.student.domain.Student;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_report_cards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentReportCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_term_id", nullable = false)
    private ExamTerm examTerm;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "class_id", nullable = false)
    private SchoolClass schoolClass;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "section_id", nullable = false)
    private Section section;

    @Column(name = "total_marks_obtained", nullable = false, precision = 6, scale = 2)
    @Builder.Default
    private BigDecimal totalMarksObtained = BigDecimal.ZERO;

    @Column(name = "max_possible_marks", nullable = false, precision = 6, scale = 2)
    @Builder.Default
    private BigDecimal maxPossibleMarks = BigDecimal.ZERO;

    @Column(nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal percentage = BigDecimal.ZERO;

    @Column(name = "overall_grade", length = 5)
    private String overallGrade;

    @Column(precision = 3, scale = 1)
    private BigDecimal cgpa;

    @Column(name = "class_rank")
    private Integer classRank;

    @Column(name = "attendance_days_present", nullable = false)
    @Builder.Default
    private Integer attendanceDaysPresent = 0;

    @Column(name = "total_working_days", nullable = false)
    @Builder.Default
    private Integer totalWorkingDays = 0;

    @Column(name = "class_teacher_remarks", length = 500)
    private String classTeacherRemarks;

    @Enumerated(EnumType.STRING)
    @Column(name = "result_status", nullable = false, length = 30)
    @Builder.Default
    private ResultStatus resultStatus = ResultStatus.PASSED;

    @Column(name = "is_published", nullable = false)
    @Builder.Default
    private boolean published = false;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "created_by", length = 50)
    private String createdBy;

    @Column(name = "updated_by", length = 50)
    private String updatedBy;
}
