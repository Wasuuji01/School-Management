package com.school.management.modules.examination.repository;

import com.school.management.modules.examination.domain.StudentCoscholasticGrade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentCoscholasticGradeRepository extends JpaRepository<StudentCoscholasticGrade, Long> {
    List<StudentCoscholasticGrade> findByExamTermIdAndStudentId(Long examTermId, Long studentId);
    Optional<StudentCoscholasticGrade> findByExamTermIdAndStudentIdAndActivityId(
            Long examTermId, Long studentId, Long activityId);
    List<StudentCoscholasticGrade> findByExamTermIdAndStudentSectionId(Long examTermId, Long sectionId);
}
