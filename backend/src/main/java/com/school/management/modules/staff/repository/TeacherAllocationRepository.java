package com.school.management.modules.staff.repository;

import com.school.management.modules.staff.domain.TeacherAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TeacherAllocationRepository extends JpaRepository<TeacherAllocation, Long> {

    List<TeacherAllocation> findByStaffId(Long staffId);

    List<TeacherAllocation> findBySchoolClassIdAndSectionId(Long classId, Long sectionId);

    boolean existsByStaffIdAndSchoolClassIdAndSectionIdAndSubjectIdAndAcademicYearId(
            Long staffId, Long classId, Long sectionId, Long subjectId, Long academicYearId
    );
}
