package com.school.management.modules.examination.repository;

import com.school.management.modules.examination.domain.StudentReportCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentReportCardRepository extends JpaRepository<StudentReportCard, Long> {
    Optional<StudentReportCard> findByExamTermIdAndStudentId(Long examTermId, Long studentId);
    List<StudentReportCard> findByExamTermIdAndSchoolClassIdAndSectionIdOrderByClassRankAsc(
            Long examTermId, Long classId, Long sectionId);
    List<StudentReportCard> findByStudentIdOrderByExamTermStartDateDesc(Long studentId);
    List<StudentReportCard> findByExamTermIdAndSchoolClassId(Long examTermId, Long classId);
}
