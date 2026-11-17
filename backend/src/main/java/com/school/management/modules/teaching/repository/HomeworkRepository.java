package com.school.management.modules.teaching.repository;

import com.school.management.modules.teaching.domain.Homework;
import com.school.management.modules.teaching.domain.HomeworkStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HomeworkRepository extends JpaRepository<Homework, Long> {

    List<Homework> findBySchoolClassIdAndSectionIdOrderByDueDateDesc(Long classId, Long sectionId);

    List<Homework> findBySchoolClassIdOrderByDueDateDesc(Long classId);

    List<Homework> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);

    long countByStatus(HomeworkStatus status);

    @Query("SELECT h FROM Homework h WHERE h.schoolClass.id = :classId " +
           "AND (h.section.id IS NULL OR h.section.id = :sectionId) " +
           "AND h.status = :status ORDER BY h.dueDate ASC")
    List<Homework> findActiveForClassSection(
            @Param("classId") Long classId,
            @Param("sectionId") Long sectionId,
            @Param("status") HomeworkStatus status);
}
