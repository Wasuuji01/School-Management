package com.school.management.modules.finance.repository;

import com.school.management.modules.finance.domain.FeeHead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FeeHeadRepository extends JpaRepository<FeeHead, Long> {
    boolean existsByCode(String code);
    Optional<FeeHead> findByCode(String code);
}
