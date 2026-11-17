package com.school.management.modules.examination.repository;

import com.school.management.modules.examination.domain.StudentMarks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentMarksRepository extends JpaRepository<StudentMarks, Long> {
    List<StudentMarks> findByAssessmentId(Long assessmentId);
    Optional<StudentMarks> findByAssessmentIdAndStudentId(Long assessmentId, Long studentId);
    
    @Query("SELECT sm FROM StudentMarks sm " +
           "JOIN sm.assessment ea " +
           "WHERE ea.examTerm.id = :termId AND sm.student.id = :studentId")
    List<StudentMarks> findByExamTermIdAndStudentId(
            @Param("termId") Long termId, 
            @Param("studentId") Long studentId);

    @Query("SELECT sm FROM StudentMarks sm " +
           "JOIN sm.assessment ea " +
           "WHERE ea.id = :assessmentId AND sm.student.section.id = :sectionId")
    List<StudentMarks> findByAssessmentIdAndSectionId(
            @Param("assessmentId") Long assessmentId, 
            @Param("sectionId") Long sectionId);

    @Query("SELECT sm FROM StudentMarks sm " +
           "JOIN sm.assessment ea " +
           "WHERE ea.examTerm.id = :termId AND ea.schoolClass.id = :classId")
    List<StudentMarks> findByExamTermIdAndClassId(
            @Param("termId") Long termId, 
            @Param("classId") Long classId);
}
