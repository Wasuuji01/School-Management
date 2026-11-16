package com.school.management.modules.academics.repository;

import com.school.management.modules.academics.domain.AcademicYear;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AcademicYearRepository extends JpaRepository<AcademicYear, Long> {

    Optional<AcademicYear> findByIsCurrentTrue();

    Optional<AcademicYear> findByName(String name);

    boolean existsByName(String name);
}
