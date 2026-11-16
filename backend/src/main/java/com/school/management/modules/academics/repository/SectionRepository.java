package com.school.management.modules.academics.repository;

import com.school.management.modules.academics.domain.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SectionRepository extends JpaRepository<Section, Long> {

    List<Section> findBySchoolClassIdOrderByNameAsc(Long classId);

    Optional<Section> findBySchoolClassIdAndName(Long classId, String name);

    boolean existsBySchoolClassIdAndName(Long classId, String name);
}
