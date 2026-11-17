package com.school.management.modules.student.repository;

import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.domain.StudentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByAdmissionNumber(String admissionNumber);

    boolean existsByAdmissionNumber(String admissionNumber);

    @Query("""
        SELECT s FROM Student s
        WHERE (:classId IS NULL OR s.schoolClass.id = :classId)
          AND (:sectionId IS NULL OR s.section.id = :sectionId)
          AND (:status IS NULL OR s.status = :status)
          AND (:search IS NULL OR LOWER(s.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
                             OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
                             OR LOWER(s.admissionNumber) LIKE LOWER(CONCAT('%', :search, '%'))
                             OR LOWER(s.rollNumber) LIKE LOWER(CONCAT('%', :search, '%')))
    """)
    Page<Student> searchStudents(
            @Param("classId") Long classId,
            @Param("sectionId") Long sectionId,
            @Param("status") StudentStatus status,
            @Param("search") String search,
            Pageable pageable
    );

    long countByStatus(StudentStatus status);

    java.util.List<Student> findBySchoolClassIdAndSectionIdOrderByRollNumberAsc(Long classId, Long sectionId);

    java.util.List<Student> findBySchoolClassIdOrderByRollNumberAsc(Long classId);
}
