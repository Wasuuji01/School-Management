package com.school.management.modules.academics.repository;

import com.school.management.modules.academics.domain.SchoolClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SchoolClassRepository extends JpaRepository<SchoolClass, Long> {

    List<SchoolClass> findAllByOrderByDisplayOrderAsc();

    Optional<SchoolClass> findByName(String name);

    boolean existsByName(String name);
}
