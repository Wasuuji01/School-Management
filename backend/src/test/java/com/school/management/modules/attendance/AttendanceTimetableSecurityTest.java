package com.school.management.modules.attendance;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.AcademicYearStatus;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.SchoolStage;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.domain.Subject;
import com.school.management.modules.academics.domain.SubjectType;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.academics.repository.SubjectRepository;
import com.school.management.modules.attendance.domain.AttendanceStatus;
import com.school.management.modules.attendance.dto.MarkStudentAttendanceRequestDto;
import com.school.management.modules.attendance.dto.StudentAttendanceItemDto;
import com.school.management.modules.student.domain.Gender;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.domain.StudentCategory;
import com.school.management.modules.student.domain.StudentStatus;
import com.school.management.modules.student.repository.StudentRepository;
import com.school.management.modules.timetable.domain.SlotType;
import com.school.management.modules.timetable.dto.CreateTimetableSlotDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AttendanceTimetableSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SchoolClassRepository classRepository;

    @Autowired
    private SectionRepository sectionRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    private Long testClassId;
    private Long testSectionId;
    private Long testYearId;
    private Long testStudentId;
    private Long testSubjectId;

    @BeforeEach
    void setupTestData() {
        AcademicYear year = academicYearRepository.findByIsCurrentTrue()
                .orElseGet(() -> academicYearRepository.save(AcademicYear.builder()
                        .name("2026-2027")
                        .startDate(LocalDate.of(2026, 4, 1))
                        .endDate(LocalDate.of(2027, 3, 31))
                        .isCurrent(true)
                        .status(AcademicYearStatus.ACTIVE)
                        .createdBy("test")
                        .build()));
        testYearId = year.getId();

        String unique = UUID.randomUUID().toString().substring(0, 4);
        SchoolClass sc = classRepository.save(SchoolClass.builder()
                .name("SecTest Class " + unique)
                .numericGrade(5)
                .stage(SchoolStage.PREPARATORY)
                .displayOrder(5)
                .createdBy("test")
                .build());
        testClassId = sc.getId();

        Section sec = sectionRepository.save(Section.builder()
                .name("A")
                .maxCapacity(35)
                .schoolClass(sc)
                .createdBy("test")
                .build());
        testSectionId = sec.getId();

        Student st = studentRepository.save(Student.builder()
                .admissionNumber("ADM-TEST-" + unique)
                .firstName("Test")
                .lastName("Student")
                .dateOfBirth(LocalDate.of(2015, 5, 20))
                .gender(Gender.MALE)
                .category(StudentCategory.GENERAL)
                .schoolClass(sc)
                .section(sec)
                .academicYear(year)
                .admissionDate(LocalDate.now())
                .status(StudentStatus.ACTIVE)
                .createdBy("test")
                .build());
        testStudentId = st.getId();

        Subject sub = subjectRepository.save(Subject.builder()
                .code("SUB-" + unique)
                .name("Test Subject " + unique)
                .subjectType(SubjectType.THEORY)
                .elective(false)
                .createdBy("test")
                .build());
        testSubjectId = sub.getId();
    }

    @Test
    @DisplayName("Unauthenticated request to attendance endpoint should return 401")
    void unauthenticatedAttendanceRequest_ShouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/students")
                        .param("sectionId", testSectionId.toString()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    @DisplayName("Teacher can query section attendance and receive 200")
    void teacherCanQueryAttendance_ShouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/students")
                        .param("sectionId", testSectionId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    @DisplayName("Teacher can bulk mark student attendance and receive 201")
    void teacherCanMarkAttendance_ShouldReturn201() throws Exception {
        MarkStudentAttendanceRequestDto req = MarkStudentAttendanceRequestDto.builder()
                .sectionId(testSectionId)
                .attendanceDate(LocalDate.now())
                .items(List.of(
                        StudentAttendanceItemDto.builder()
                                .studentId(testStudentId)
                                .status(AttendanceStatus.PRESENT)
                                .remarks("Present on time")
                                .build()
                ))
                .build();

        mockMvc.perform(post("/api/v1/attendance/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.presentCount").value(1));
    }

    @Test
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    @DisplayName("Teacher cannot create timetable slots and receives 403 Forbidden")
    void teacherCannotCreateTimetableSlot_ShouldReturn403() throws Exception {
        CreateTimetableSlotDto dto = CreateTimetableSlotDto.builder()
                .academicYearId(testYearId)
                .classId(testClassId)
                .sectionId(testSectionId)
                .dayOfWeek(DayOfWeek.WEDNESDAY)
                .periodNumber(1)
                .startTime(LocalTime.of(8, 30))
                .endTime(LocalTime.of(9, 15))
                .subjectId(testSubjectId)
                .slotType(SlotType.LECTURE)
                .build();

        mockMvc.perform(post("/api/v1/timetable/slots")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    @DisplayName("Admin can create timetable slot and conflict returns 409")
    void adminCanCreateTimetableSlot_ConflictReturns409() throws Exception {
        CreateTimetableSlotDto dto = CreateTimetableSlotDto.builder()
                .academicYearId(testYearId)
                .classId(testClassId)
                .sectionId(testSectionId)
                .dayOfWeek(DayOfWeek.THURSDAY)
                .periodNumber(2)
                .startTime(LocalTime.of(9, 15))
                .endTime(LocalTime.of(10, 0))
                .subjectId(testSubjectId)
                .slotType(SlotType.LECTURE)
                .build();

        mockMvc.perform(post("/api/v1/timetable/slots")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));

        // Duplicate slot creation in the same section, day, and period should return 409 Conflict
        mockMvc.perform(post("/api/v1/timetable/slots")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isConflict());
    }
}
