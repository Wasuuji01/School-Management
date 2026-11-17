package com.school.management.modules.timetable.service;

import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.Room;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.domain.Subject;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.RoomRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.academics.repository.SubjectRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.staff.domain.Staff;
import com.school.management.modules.staff.repository.StaffRepository;
import com.school.management.modules.timetable.domain.SlotType;
import com.school.management.modules.timetable.domain.TimetableSlot;
import com.school.management.modules.timetable.dto.CreateTimetableSlotDto;
import com.school.management.modules.timetable.dto.TimetableSlotDto;
import com.school.management.modules.timetable.repository.TimetableSlotRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class TimetableService {

    private final TimetableSlotRepository slotRepository;
    private final AcademicYearRepository academicYearRepository;
    private final SchoolClassRepository classRepository;
    private final SectionRepository sectionRepository;
    private final SubjectRepository subjectRepository;
    private final StaffRepository staffRepository;
    private final RoomRepository roomRepository;
    private final AuditLogService auditLogService;

    public TimetableService(TimetableSlotRepository slotRepository,
                            AcademicYearRepository academicYearRepository,
                            SchoolClassRepository classRepository,
                            SectionRepository sectionRepository,
                            SubjectRepository subjectRepository,
                            StaffRepository staffRepository,
                            RoomRepository roomRepository,
                            AuditLogService auditLogService) {
        this.slotRepository = slotRepository;
        this.academicYearRepository = academicYearRepository;
        this.classRepository = classRepository;
        this.sectionRepository = sectionRepository;
        this.subjectRepository = subjectRepository;
        this.staffRepository = staffRepository;
        this.roomRepository = roomRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<TimetableSlotDto> getSectionTimetable(Long sectionId, Long academicYearId) {
        Long yearId = academicYearId;
        if (yearId == null) {
            yearId = academicYearRepository.findByIsCurrentTrue()
                    .map(AcademicYear::getId)
                    .orElseThrow(() -> new ResourceNotFoundException("No active academic year found"));
        }
        return slotRepository.findBySectionIdAndAcademicYearIdOrderByDayOfWeekAscPeriodNumberAsc(sectionId, yearId)
                .stream()
                .map(TimetableSlotDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TimetableSlotDto> getTeacherTimetable(Long teacherId, Long academicYearId) {
        Long yearId = academicYearId;
        if (yearId == null) {
            yearId = academicYearRepository.findByIsCurrentTrue()
                    .map(AcademicYear::getId)
                    .orElseThrow(() -> new ResourceNotFoundException("No active academic year found"));
        }
        return slotRepository.findByTeacherIdAndAcademicYearIdOrderByDayOfWeekAscPeriodNumberAsc(teacherId, yearId)
                .stream()
                .map(TimetableSlotDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public TimetableSlotDto createSlot(CreateTimetableSlotDto dto, String actorUsername) {
        AcademicYear academicYear = academicYearRepository.findById(dto.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("Academic Year not found with ID: " + dto.getAcademicYearId()));

        SchoolClass schoolClass = classRepository.findById(dto.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + dto.getClassId()));

        Section section = sectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section not found with ID: " + dto.getSectionId()));

        // Conflict 1: Section conflict (section cannot have 2 slots at the same day & period)
        if (slotRepository.existsBySectionIdAndAcademicYearIdAndDayOfWeekAndPeriodNumber(
                section.getId(), academicYear.getId(), dto.getDayOfWeek(), dto.getPeriodNumber())) {
            throw new DuplicateResourceException(
                    "Section " + section.getName() + " already has a scheduled slot on " + dto.getDayOfWeek() + " Period " + dto.getPeriodNumber());
        }

        // Conflict 2: Teacher conflict (teacher cannot teach 2 classes at the same day & period)
        Staff teacher = null;
        if (dto.getTeacherId() != null) {
            teacher = staffRepository.findById(dto.getTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with ID: " + dto.getTeacherId()));

            if (slotRepository.existsByTeacherIdAndAcademicYearIdAndDayOfWeekAndPeriodNumber(
                    teacher.getId(), academicYear.getId(), dto.getDayOfWeek(), dto.getPeriodNumber())) {
                throw new DuplicateResourceException(
                        "Teacher " + teacher.getFullName() + " is already assigned to another class on " + dto.getDayOfWeek() + " Period " + dto.getPeriodNumber());
            }
        }

        // Conflict 3: Room conflict (room cannot be occupied by 2 classes at the same day & period)
        Room room = null;
        if (dto.getRoomId() != null) {
            room = roomRepository.findById(dto.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + dto.getRoomId()));

            if (slotRepository.existsByRoomIdAndAcademicYearIdAndDayOfWeekAndPeriodNumber(
                    room.getId(), academicYear.getId(), dto.getDayOfWeek(), dto.getPeriodNumber())) {
                throw new DuplicateResourceException(
                        "Room " + room.getRoomNumber() + " is already occupied on " + dto.getDayOfWeek() + " Period " + dto.getPeriodNumber());
            }
        }

        Subject subject = null;
        if (dto.getSubjectId() != null) {
            subject = subjectRepository.findById(dto.getSubjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subject not found with ID: " + dto.getSubjectId()));
        }

        TimetableSlot slot = TimetableSlot.builder()
                .academicYear(academicYear)
                .schoolClass(schoolClass)
                .section(section)
                .dayOfWeek(dto.getDayOfWeek())
                .periodNumber(dto.getPeriodNumber())
                .startTime(dto.getStartTime())
                .endTime(dto.getEndTime())
                .subject(subject)
                .teacher(teacher)
                .room(room)
                .slotType(dto.getSlotType() != null ? dto.getSlotType() : SlotType.LECTURE)
                .build();

        TimetableSlot saved = slotRepository.save(slot);

        auditLogService.logEvent(
                null,
                "CREATE",
                "TIMETABLE_SLOT",
                saved.getId().toString(),
                "SUCCESS",
                "Created timetable slot for " + section.getName() + " on " + dto.getDayOfWeek() + " P" + dto.getPeriodNumber(),
                "127.0.0.1"
        );

        return TimetableSlotDto.fromEntity(saved);
    }

    @Transactional
    public void deleteSlot(Long id, String actorUsername) {
        TimetableSlot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timetable slot not found with ID: " + id));

        slotRepository.delete(slot);

        auditLogService.logEvent(
                null,
                "DELETE",
                "TIMETABLE_SLOT",
                id.toString(),
                "SUCCESS",
                "Deleted timetable slot " + id,
                "127.0.0.1"
        );
    }
}
