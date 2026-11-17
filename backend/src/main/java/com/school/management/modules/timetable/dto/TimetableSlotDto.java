package com.school.management.modules.timetable.dto;

import com.school.management.modules.timetable.domain.SlotType;
import com.school.management.modules.timetable.domain.TimetableSlot;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.DayOfWeek;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimetableSlotDto {
    private Long id;
    private Long academicYearId;
    private String academicYearName;
    private Long classId;
    private String className;
    private Long sectionId;
    private String sectionName;
    private DayOfWeek dayOfWeek;
    private Integer periodNumber;
    private LocalTime startTime;
    private LocalTime endTime;
    private Long subjectId;
    private String subjectName;
    private String subjectCode;
    private Long teacherId;
    private String teacherName;
    private String teacherCode;
    private Long roomId;
    private String roomNumber;
    private SlotType slotType;

    public static TimetableSlotDto fromEntity(TimetableSlot slot) {
        return TimetableSlotDto.builder()
                .id(slot.getId())
                .academicYearId(slot.getAcademicYear().getId())
                .academicYearName(slot.getAcademicYear().getName())
                .classId(slot.getSchoolClass().getId())
                .className(slot.getSchoolClass().getName())
                .sectionId(slot.getSection().getId())
                .sectionName(slot.getSection().getName())
                .dayOfWeek(slot.getDayOfWeek())
                .periodNumber(slot.getPeriodNumber())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .subjectId(slot.getSubject() != null ? slot.getSubject().getId() : null)
                .subjectName(slot.getSubject() != null ? slot.getSubject().getName() : null)
                .subjectCode(slot.getSubject() != null ? slot.getSubject().getCode() : null)
                .teacherId(slot.getTeacher() != null ? slot.getTeacher().getId() : null)
                .teacherName(slot.getTeacher() != null ? slot.getTeacher().getFullName() : null)
                .teacherCode(slot.getTeacher() != null ? slot.getTeacher().getEmployeeCode() : null)
                .roomId(slot.getRoom() != null ? slot.getRoom().getId() : null)
                .roomNumber(slot.getRoom() != null ? slot.getRoom().getRoomNumber() : null)
                .slotType(slot.getSlotType())
                .build();
    }
}
