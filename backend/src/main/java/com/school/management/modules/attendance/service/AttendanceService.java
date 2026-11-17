package com.school.management.modules.attendance.service;

import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.attendance.domain.AttendanceStatus;
import com.school.management.modules.attendance.domain.StaffAttendance;
import com.school.management.modules.attendance.domain.StudentAttendance;
import com.school.management.modules.attendance.dto.*;
import com.school.management.modules.attendance.repository.StaffAttendanceRepository;
import com.school.management.modules.attendance.repository.StudentAttendanceRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.staff.domain.Staff;
import com.school.management.modules.staff.repository.StaffRepository;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.repository.StudentRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class AttendanceService {

    private final StudentAttendanceRepository studentAttendanceRepository;
    private final StaffAttendanceRepository staffAttendanceRepository;
    private final StudentRepository studentRepository;
    private final StaffRepository staffRepository;
    private final SectionRepository sectionRepository;
    private final AuditLogService auditLogService;

    public AttendanceService(StudentAttendanceRepository studentAttendanceRepository,
                             StaffAttendanceRepository staffAttendanceRepository,
                             StudentRepository studentRepository,
                             StaffRepository staffRepository,
                             SectionRepository sectionRepository,
                             AuditLogService auditLogService) {
        this.studentAttendanceRepository = studentAttendanceRepository;
        this.staffAttendanceRepository = staffAttendanceRepository;
        this.studentRepository = studentRepository;
        this.staffRepository = staffRepository;
        this.sectionRepository = sectionRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public AttendanceSummaryDto markStudentAttendance(MarkStudentAttendanceRequestDto req, String actorUsername) {
        Section section = sectionRepository.findById(req.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section not found with ID: " + req.getSectionId()));

        List<StudentAttendance> savedRecords = new ArrayList<>();
        int present = 0;
        int absent = 0;
        int late = 0;
        int halfDay = 0;
        int excused = 0;

        for (StudentAttendanceItemDto item : req.getItems()) {
            Student student = studentRepository.findById(item.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + item.getStudentId()));

            StudentAttendance record = studentAttendanceRepository
                    .findByStudentIdAndAttendanceDate(student.getId(), req.getAttendanceDate())
                    .orElseGet(() -> StudentAttendance.builder()
                            .student(student)
                            .schoolClass(section.getSchoolClass())
                            .section(section)
                            .academicYear(student.getAcademicYear())
                            .attendanceDate(req.getAttendanceDate())
                            .build());

            record.setStatus(item.getStatus());
            record.setRemarks(item.getRemarks());
            record.setMarkedByUsername(actorUsername);
            record.setMarkedAt(LocalDateTime.now());

            savedRecords.add(studentAttendanceRepository.save(record));

            switch (item.getStatus()) {
                case PRESENT -> present++;
                case ABSENT -> absent++;
                case LATE -> late++;
                case HALF_DAY -> halfDay++;
                case EXCUSED -> excused++;
            }
        }

        int total = req.getItems().size();
        double percentage = total > 0 ? ((double) present / total) * 100.0 : 0.0;

        auditLogService.logEvent(
                null,
                "CREATE",
                "STUDENT_ATTENDANCE",
                section.getId().toString(),
                "SUCCESS",
                "Marked daily attendance for Section " + section.getName() + " on " + req.getAttendanceDate() + " (" + total + " students)",
                "127.0.0.1"
        );

        return AttendanceSummaryDto.builder()
                .sectionId(section.getId())
                .sectionName(section.getName())
                .className(section.getSchoolClass().getName())
                .attendanceDate(req.getAttendanceDate())
                .totalStudents(total)
                .presentCount(present)
                .absentCount(absent)
                .lateCount(late)
                .halfDayCount(halfDay)
                .excusedCount(excused)
                .attendancePercentage(Math.round(percentage * 10.0) / 10.0)
                .build();
    }

    @Transactional(readOnly = true)
    public List<StudentAttendanceDto> getSectionAttendance(Long sectionId, LocalDate date) {
        return studentAttendanceRepository.findBySectionIdAndAttendanceDate(sectionId, date)
                .stream()
                .map(StudentAttendanceDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AttendanceSummaryDto getSectionSummary(Long sectionId, LocalDate date) {
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found with ID: " + sectionId));

        List<StudentAttendance> records = studentAttendanceRepository.findBySectionIdAndAttendanceDate(sectionId, date);
        int present = 0;
        int absent = 0;
        int late = 0;
        int halfDay = 0;
        int excused = 0;

        for (StudentAttendance r : records) {
            switch (r.getStatus()) {
                case PRESENT -> present++;
                case ABSENT -> absent++;
                case LATE -> late++;
                case HALF_DAY -> halfDay++;
                case EXCUSED -> excused++;
            }
        }

        int total = records.size();
        double percentage = total > 0 ? ((double) present / total) * 100.0 : 0.0;

        return AttendanceSummaryDto.builder()
                .sectionId(section.getId())
                .sectionName(section.getName())
                .className(section.getSchoolClass().getName())
                .attendanceDate(date)
                .totalStudents(total)
                .presentCount(present)
                .absentCount(absent)
                .lateCount(late)
                .halfDayCount(halfDay)
                .excusedCount(excused)
                .attendancePercentage(Math.round(percentage * 10.0) / 10.0)
                .build();
    }

    @Transactional(readOnly = true)
    public StudentAttendanceStatsDto getStudentStats(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));

        long total = studentAttendanceRepository.countByStudentId(studentId);
        long present = studentAttendanceRepository.countByStudentIdAndStatus(studentId, AttendanceStatus.PRESENT);
        long absent = studentAttendanceRepository.countByStudentIdAndStatus(studentId, AttendanceStatus.ABSENT);
        long late = studentAttendanceRepository.countByStudentIdAndStatus(studentId, AttendanceStatus.LATE);
        long excused = studentAttendanceRepository.countByStudentIdAndStatus(studentId, AttendanceStatus.EXCUSED);

        double percentage = total > 0 ? ((double) present / total) * 100.0 : 0.0;

        List<StudentAttendanceDto> history = studentAttendanceRepository
                .findByStudentIdAndAttendanceDateBetweenOrderByAttendanceDateAsc(studentId, LocalDate.now().minusDays(30), LocalDate.now())
                .stream()
                .map(StudentAttendanceDto::fromEntity)
                .collect(Collectors.toList());

        return StudentAttendanceStatsDto.builder()
                .studentId(student.getId())
                .studentName(student.getFullName())
                .admissionNumber(student.getAdmissionNumber())
                .totalWorkingDays(total)
                .presentDays(present)
                .absentDays(absent)
                .lateDays(late)
                .excusedDays(excused)
                .attendancePercentage(Math.round(percentage * 10.0) / 10.0)
                .recentHistory(history)
                .build();
    }

    @Transactional
    public StaffAttendanceDto markStaffAttendance(MarkStaffAttendanceRequestDto req, String actorUsername) {
        Staff staff = staffRepository.findById(req.getStaffId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found with ID: " + req.getStaffId()));

        StaffAttendance record = staffAttendanceRepository
                .findByStaffIdAndAttendanceDate(staff.getId(), req.getAttendanceDate())
                .orElseGet(() -> StaffAttendance.builder()
                        .staff(staff)
                        .attendanceDate(req.getAttendanceDate())
                        .build());

        record.setStatus(req.getStatus());
        record.setCheckInTime(req.getCheckInTime());
        record.setCheckOutTime(req.getCheckOutTime());
        record.setRemarks(req.getRemarks());
        record.setMarkedByUsername(actorUsername);

        StaffAttendance saved = staffAttendanceRepository.save(record);
        return StaffAttendanceDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<StaffAttendanceDto> getStaffAttendance(LocalDate date) {
        return staffAttendanceRepository.findByAttendanceDate(date)
                .stream()
                .map(StaffAttendanceDto::fromEntity)
                .collect(Collectors.toList());
    }
}
