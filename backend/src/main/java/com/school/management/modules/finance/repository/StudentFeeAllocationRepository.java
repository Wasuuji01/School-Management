package com.school.management.modules.finance.repository;

import com.school.management.modules.finance.domain.FeeAllocationStatus;
import com.school.management.modules.finance.domain.StudentFeeAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface StudentFeeAllocationRepository extends JpaRepository<StudentFeeAllocation, Long> {

    List<StudentFeeAllocation> findByStudentIdAndAcademicYearIdOrderByDueDateAsc(Long studentId, Long academicYearId);

    List<StudentFeeAllocation> findByStudentIdOrderByDueDateAsc(Long studentId);

    List<StudentFeeAllocation> findByStudentIdAndStatusNot(Long studentId, FeeAllocationStatus status);

    List<StudentFeeAllocation> findByStatusInAndDueDateBefore(List<FeeAllocationStatus> statuses, LocalDate date);

    @Query("SELECT COALESCE(SUM(sfa.netAmount), 0) FROM StudentFeeAllocation sfa WHERE sfa.academicYear.id = :yearId")
    BigDecimal sumTotalBilled(@Param("yearId") Long yearId);

    @Query("SELECT COALESCE(SUM(sfa.paidAmount), 0) FROM StudentFeeAllocation sfa WHERE sfa.academicYear.id = :yearId")
    BigDecimal sumTotalCollected(@Param("yearId") Long yearId);

    @Query("SELECT COUNT(DISTINCT sfa.student.id) FROM StudentFeeAllocation sfa " +
           "WHERE sfa.academicYear.id = :yearId AND sfa.status IN ('UNPAID', 'PARTIAL') AND sfa.dueDate < :today")
    long countDefaulters(@Param("yearId") Long yearId, @Param("today") LocalDate today);

    @Query("SELECT sfa FROM StudentFeeAllocation sfa " +
           "WHERE sfa.status IN ('UNPAID', 'PARTIAL') AND sfa.dueDate < :today ORDER BY sfa.dueDate ASC")
    List<StudentFeeAllocation> findDefaulterAllocations(@Param("today") LocalDate today);
}
