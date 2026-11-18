package com.school.management.modules.transport.repository;

import com.school.management.modules.transport.domain.AllocationStatus;
import com.school.management.modules.transport.domain.StudentTransportAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentTransportAllocationRepository extends JpaRepository<StudentTransportAllocation, Long> {

    List<StudentTransportAllocation> findByRouteIdAndStatus(Long routeId, AllocationStatus status);

    List<StudentTransportAllocation> findByStopIdAndStatus(Long stopId, AllocationStatus status);

    Optional<StudentTransportAllocation> findByStudentIdAndAcademicYearIdAndStatus(Long studentId, Long academicYearId, AllocationStatus status);

    long countByRouteIdAndStatus(Long routeId, AllocationStatus status);

    long countByStatus(AllocationStatus status);

    @Query("SELECT a FROM StudentTransportAllocation a WHERE a.route.id = :routeId AND a.status = 'ACTIVE' ORDER BY a.stop.stopOrder ASC, a.student.firstName ASC")
    List<StudentTransportAllocation> findActiveAllocationsByRouteOrderByStop(@Param("routeId") Long routeId);
}
