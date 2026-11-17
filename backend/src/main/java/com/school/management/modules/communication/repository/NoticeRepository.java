package com.school.management.modules.communication.repository;

import com.school.management.modules.communication.domain.Notice;
import com.school.management.modules.communication.domain.NoticeAudience;
import com.school.management.modules.communication.domain.NoticeCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {

    @Query("SELECT n FROM Notice n WHERE n.active = true " +
           "AND (n.expiresAt IS NULL OR n.expiresAt >= :currentDate) " +
           "AND (n.targetAudience = 'ALL' OR n.targetAudience = :audience) " +
           "ORDER BY CASE n.priority WHEN 'URGENT' THEN 1 WHEN 'HIGH' THEN 2 ELSE 3 END, n.publishedAt DESC")
    List<Notice> findActiveNoticesForAudience(
            @Param("audience") NoticeAudience audience,
            @Param("currentDate") LocalDate currentDate);

    @Query("SELECT n FROM Notice n WHERE n.active = true " +
           "AND (n.expiresAt IS NULL OR n.expiresAt >= :currentDate) " +
           "ORDER BY n.publishedAt DESC")
    List<Notice> findAllActiveNotices(@Param("currentDate") LocalDate currentDate);

    List<Notice> findByCategoryAndActiveTrueOrderByPublishedAtDesc(NoticeCategory category);

    long countByActiveTrue();
}
