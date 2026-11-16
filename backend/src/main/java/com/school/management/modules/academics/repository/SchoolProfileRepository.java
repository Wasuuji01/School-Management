package com.school.management.modules.academics.repository;

import com.school.management.modules.academics.domain.SchoolProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SchoolProfileRepository extends JpaRepository<SchoolProfile, Long> {

    Optional<SchoolProfile> findFirstByOrderByIdAsc();
}
