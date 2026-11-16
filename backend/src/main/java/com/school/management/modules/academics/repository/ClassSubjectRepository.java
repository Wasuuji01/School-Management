package com.school.management.modules.academics.repository;

import com.school.management.modules.academics.domain.ClassSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClassSubjectRepository extends JpaRepository<ClassSubject, Long> {

    List<ClassSubject> findBySchoolClassId(Long classId);

    Optional<ClassSubject> findBySchoolClassIdAndSubjectId(Long classId, Long subjectId);

    boolean existsBySchoolClassIdAndSubjectId(Long classId, Long subjectId);
}
