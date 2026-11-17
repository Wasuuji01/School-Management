package com.school.management.modules.examination.repository;

import com.school.management.modules.examination.domain.ExamTerm;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamTermRepository extends JpaRepository<ExamTerm, Long> {
    List<ExamTerm> findByAcademicYearIdOrderByStartDateAsc(Long academicYearId);
    Optional<ExamTerm> findByAcademicYearIdAndCode(Long academicYearId, String code);
    Optional<ExamTerm> findByCode(String code);
}
