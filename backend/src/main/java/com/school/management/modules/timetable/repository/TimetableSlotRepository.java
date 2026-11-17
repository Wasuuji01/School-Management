package com.school.management.modules.timetable.repository;

import com.school.management.modules.timetable.domain.TimetableSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.DayOfWeek;
import java.util.List;

@Repository
public interface TimetableSlotRepository extends JpaRepository<TimetableSlot, Long> {

    List<TimetableSlot> findBySectionIdAndAcademicYearIdOrderByDayOfWeekAscPeriodNumberAsc(
            Long sectionId, Long academicYearId);

    List<TimetableSlot> findByTeacherIdAndAcademicYearIdOrderByDayOfWeekAscPeriodNumberAsc(
            Long teacherId, Long academicYearId);

    boolean existsBySectionIdAndAcademicYearIdAndDayOfWeekAndPeriodNumber(
            Long sectionId, Long academicYearId, DayOfWeek dayOfWeek, Integer periodNumber);

    boolean existsBySectionIdAndAcademicYearIdAndDayOfWeekAndPeriodNumberAndIdNot(
            Long sectionId, Long academicYearId, DayOfWeek dayOfWeek, Integer periodNumber, Long id);

    boolean existsByTeacherIdAndAcademicYearIdAndDayOfWeekAndPeriodNumber(
            Long teacherId, Long academicYearId, DayOfWeek dayOfWeek, Integer periodNumber);

    boolean existsByTeacherIdAndAcademicYearIdAndDayOfWeekAndPeriodNumberAndIdNot(
            Long teacherId, Long academicYearId, DayOfWeek dayOfWeek, Integer periodNumber, Long id);

    boolean existsByRoomIdAndAcademicYearIdAndDayOfWeekAndPeriodNumber(
            Long roomId, Long academicYearId, DayOfWeek dayOfWeek, Integer periodNumber);

    boolean existsByRoomIdAndAcademicYearIdAndDayOfWeekAndPeriodNumberAndIdNot(
            Long roomId, Long academicYearId, DayOfWeek dayOfWeek, Integer periodNumber, Long id);
}
