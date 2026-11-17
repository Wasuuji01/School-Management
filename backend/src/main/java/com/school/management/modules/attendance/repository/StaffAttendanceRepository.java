package com.school.management.modules.attendance.repository;

import com.school.management.modules.attendance.domain.StaffAttendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface StaffAttendanceRepository extends JpaRepository<StaffAttendance, Long> {

    Optional<StaffAttendance> findByStaffIdAndAttendanceDate(Long staffId, LocalDate attendanceDate);

    List<StaffAttendance> findByAttendanceDate(LocalDate attendanceDate);

    List<StaffAttendance> findByStaffIdAndAttendanceDateBetweenOrderByAttendanceDateAsc(
            Long staffId, LocalDate startDate, LocalDate endDate);
}
