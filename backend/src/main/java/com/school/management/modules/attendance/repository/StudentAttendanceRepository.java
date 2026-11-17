package com.school.management.modules.attendance.repository;

import com.school.management.modules.attendance.domain.AttendanceStatus;
import com.school.management.modules.attendance.domain.StudentAttendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentAttendanceRepository extends JpaRepository<StudentAttendance, Long> {

    Optional<StudentAttendance> findByStudentIdAndAttendanceDate(Long studentId, LocalDate attendanceDate);

    List<StudentAttendance> findBySectionIdAndAttendanceDate(Long sectionId, LocalDate attendanceDate);

    List<StudentAttendance> findByStudentIdAndAttendanceDateBetweenOrderByAttendanceDateAsc(
            Long studentId, LocalDate startDate, LocalDate endDate);

    long countByStudentId(Long studentId);

    long countByStudentIdAndStatus(Long studentId, AttendanceStatus status);

    long countBySectionIdAndAttendanceDate(Long sectionId, LocalDate attendanceDate);

    long countBySectionIdAndAttendanceDateAndStatus(Long sectionId, LocalDate attendanceDate, AttendanceStatus status);

    @Query("SELECT sa.status, COUNT(sa) FROM StudentAttendance sa " +
           "WHERE sa.section.id = :sectionId AND sa.attendanceDate = :date GROUP BY sa.status")
    List<Object[]> getSectionDailySummary(@Param("sectionId") Long sectionId, @Param("date") LocalDate date);
}
