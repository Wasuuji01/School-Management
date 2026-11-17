package com.school.management.modules.examination.repository;

import com.school.management.modules.examination.domain.ExamAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamAssessmentRepository extends JpaRepository<ExamAssessment, Long> {
    List<ExamAssessment> findByExamTermIdAndSchoolClassId(Long examTermId, Long classId);
    List<ExamAssessment> findByExamTermIdAndSchoolClassIdAndSubjectId(Long examTermId, Long classId, Long subjectId);
    Optional<ExamAssessment> findByExamTermIdAndSchoolClassIdAndSubjectIdAndAssessmentName(
            Long examTermId, Long classId, Long subjectId, String assessmentName);
    List<ExamAssessment> findByExamTermId(Long examTermId);
}
