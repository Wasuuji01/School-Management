package com.school.management.modules.examination.repository;

import com.school.management.modules.examination.domain.CoscholasticActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CoscholasticActivityRepository extends JpaRepository<CoscholasticActivity, Long> {
    List<CoscholasticActivity> findAllByOrderByDisplayOrderAsc();
    Optional<CoscholasticActivity> findByCode(String code);
}
