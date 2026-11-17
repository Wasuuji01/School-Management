package com.school.management.modules.communication.repository;

import com.school.management.modules.communication.domain.AcademicEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AcademicEventRepository extends JpaRepository<AcademicEvent, Long> {

    List<AcademicEvent> findByAcademicYearIdOrderByStartDateAsc(Long academicYearId);

    @Query("SELECT e FROM AcademicEvent e WHERE e.academicYear.id = :yearId " +
           "AND e.endDate >= :startDate AND e.startDate <= :endDate " +
           "ORDER BY e.startDate ASC")
    List<AcademicEvent> findEventsInDateRange(
            @Param("yearId") Long yearId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    List<AcademicEvent> findByAcademicYearIdAndHolidayTrueOrderByStartDateAsc(Long academicYearId);
}
