package com.school.management.modules.finance.repository;

import com.school.management.modules.finance.domain.FeeConcession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FeeConcessionRepository extends JpaRepository<FeeConcession, Long> {
    boolean existsByCode(String code);
    Optional<FeeConcession> findByCode(String code);
    List<FeeConcession> findByActiveTrue();
}
