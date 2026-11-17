package com.school.management.modules.teaching;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.academics.domain.*;
import com.school.management.modules.academics.repository.*;
import com.school.management.modules.communication.domain.NoticeAudience;
import com.school.management.modules.communication.domain.NoticeCategory;
import com.school.management.modules.communication.domain.NoticePriority;
import com.school.management.modules.communication.dto.CreateNoticeDto;
import com.school.management.modules.communication.repository.NoticeRepository;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.domain.UserStatus;
import com.school.management.modules.identity.repository.UserRepository;
import com.school.management.modules.student.domain.Gender;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.domain.StudentCategory;
import com.school.management.modules.student.domain.StudentStatus;
import com.school.management.modules.student.repository.StudentRepository;
import com.school.management.modules.teaching.domain.Homework;
import com.school.management.modules.teaching.domain.HomeworkStatus;
import com.school.management.modules.teaching.domain.HomeworkSubmission;
import com.school.management.modules.teaching.domain.SubmissionStatus;
import com.school.management.modules.teaching.dto.CreateHomeworkDto;
import com.school.management.modules.teaching.dto.EvaluateSubmissionDto;
import com.school.management.modules.teaching.dto.SubmitHomeworkDto;
import com.school.management.modules.teaching.repository.HomeworkRepository;
import com.school.management.modules.teaching.repository.HomeworkSubmissionRepository;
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

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TeachingCommunicationSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private HomeworkRepository homeworkRepository;

    @Autowired
    private HomeworkSubmissionRepository submissionRepository;

    @Autowired
    private NoticeRepository noticeRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private SectionRepository sectionRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    private AcademicYear testYear;
    private SchoolClass testClass;
    private Section testSection;
    private Subject testSubject;
    private Student testStudent;
    private User testTeacher;
    private Homework testHomework;

    @BeforeEach
    void setupTestData() {
        String suffix = UUID.randomUUID().toString().substring(0, 6);

        testYear = academicYearRepository.findByIsCurrentTrue()
                .orElseGet(() -> academicYearRepository.save(AcademicYear.builder()
                        .name("2026-2027")
                        .startDate(LocalDate.of(2026, 4, 1))
                        .endDate(LocalDate.of(2027, 3, 31))
                        .isCurrent(true)
                        .status(AcademicYearStatus.ACTIVE)
                        .build()));

        testClass = schoolClassRepository.save(SchoolClass.builder()
                .name("Class-Teach-" + suffix)
                .numericGrade(10)
                .stage(SchoolStage.SECONDARY)
                .displayOrder(1)
                .build());

        testSection = sectionRepository.save(Section.builder()
                .name("A")
                .schoolClass(testClass)
                .maxCapacity(40)
                .build());

        testSubject = subjectRepository.save(Subject.builder()
                .code("SBJ-" + suffix)
                .name("Subject " + suffix)
                .subjectType(SubjectType.THEORY)
                .elective(false)
                .build());

        testTeacher = userRepository.save(User.builder()
                .username("teacher_" + suffix)
                .email("teacher_" + suffix + "@test.com")
                .status(UserStatus.ACTIVE)
                .build());

        testStudent = studentRepository.save(Student.builder()
                .admissionNumber("ADM-TC-" + suffix)
                .firstName("Teaching")
                .lastName("Student")
                .dateOfBirth(LocalDate.of(2010, 5, 15))
                .admissionDate(LocalDate.now())
                .gender(Gender.MALE)
                .category(StudentCategory.GENERAL)
                .schoolClass(testClass)
                .section(testSection)
                .academicYear(testYear)
                .rollNumber("1")
                .status(StudentStatus.ACTIVE)
                .apaarId("123456789012")
                .penNumber("12345678901")
                .build());

        testHomework = homeworkRepository.save(Homework.builder()
                .schoolClass(testClass)
                .section(testSection)
                .subject(testSubject)
                .teacher(testTeacher)
                .title("Initial Homework " + suffix)
                .description("Solve problems 1 to 10")
                .assignedDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(5))
                .maxMarks(new BigDecimal("20.00"))
                .status(HomeworkStatus.ASSIGNED)
                .build());
    }

    @Test
    @DisplayName("Unauthenticated request to homework should return 401")
    void unauthenticated_homework_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/homework")
                        .param("classId", testClass.getId().toString())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "teacher_user", roles = {"TEACHER"})
    @DisplayName("Teacher can create homework assignment (201 Created)")
    void createHomework_withTeacherRole_shouldReturn201() throws Exception {
        CreateHomeworkDto dto = CreateHomeworkDto.builder()
                .classId(testClass.getId())
                .sectionId(testSection.getId())
                .subjectId(testSubject.getId())
                .title("Algebra Word Problems")
                .description("Complete exercises 4.1 to 4.3")
                .assignedDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(3))
                .maxMarks(new BigDecimal("25.00"))
                .build();

        mockMvc.perform(post("/api/v1/homework")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Algebra Word Problems"))
                .andExpect(jsonPath("$.data.className").value(testClass.getName()));
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student cannot create homework assignment (403 Forbidden)")
    void createHomework_withStudentRole_shouldReturn403() throws Exception {
        CreateHomeworkDto dto = CreateHomeworkDto.builder()
                .classId(testClass.getId())
                .subjectId(testSubject.getId())
                .title("Unauthorized Assignment")
                .description("Should be rejected")
                .assignedDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(2))
                .build();

        mockMvc.perform(post("/api/v1/homework")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student can submit homework (200 OK)")
    void submitHomework_withStudentRole_shouldReturn200() throws Exception {
        SubmitHomeworkDto dto = SubmitHomeworkDto.builder()
                .studentId(testStudent.getId())
                .submissionText("Here are my answers to problems 1 through 10.")
                .attachmentUrl("https://storage.school.edu/uploads/answers.pdf")
                .build();

        mockMvc.perform(post("/api/v1/homework/" + testHomework.getId() + "/submit")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.studentId").value(testStudent.getId()))
                .andExpect(jsonPath("$.data.status").value("SUBMITTED"));
    }

    @Test
    @WithMockUser(username = "teacher_user", roles = {"TEACHER"})
    @DisplayName("Teacher can evaluate homework submission (200 OK)")
    void evaluateSubmission_withTeacherRole_shouldReturn200() throws Exception {
        // Prepare submission first
        HomeworkSubmission sub = submissionRepository.save(HomeworkSubmission.builder()
                .homework(testHomework)
                .student(testStudent)
                .submissionText("Completed questions.")
                .status(SubmissionStatus.SUBMITTED)
                .build());

        EvaluateSubmissionDto dto = EvaluateSubmissionDto.builder()
                .marksObtained(new BigDecimal("18.50"))
                .feedback("Well written and accurate calculation.")
                .build();

        mockMvc.perform(post("/api/v1/homework/submissions/" + sub.getId() + "/evaluate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.marksObtained").value(18.50))
                .andExpect(jsonPath("$.data.status").value("EVALUATED"));
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student cannot publish notice circular (403 Forbidden)")
    void createNotice_withStudentRole_shouldReturn403() throws Exception {
        CreateNoticeDto dto = CreateNoticeDto.builder()
                .title("Unauthorized Announcement")
                .content("Spam notice")
                .category(NoticeCategory.GENERAL)
                .targetAudience(NoticeAudience.ALL)
                .priority(NoticePriority.NORMAL)
                .build();

        mockMvc.perform(post("/api/v1/notices")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    @DisplayName("Admin can publish official notice circular (201 Created)")
    void createNotice_withAdminRole_shouldReturn201() throws Exception {
        CreateNoticeDto dto = CreateNoticeDto.builder()
                .title("Annual Sports Day 2026")
                .content("Sports Day will be held on the main athletic ground.")
                .category(NoticeCategory.EVENT)
                .targetAudience(NoticeAudience.ALL)
                .priority(NoticePriority.HIGH)
                .expiresAt(LocalDate.now().plusDays(30))
                .build();

        mockMvc.perform(post("/api/v1/notices")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Annual Sports Day 2026"))
                .andExpect(jsonPath("$.data.priority").value("HIGH"));
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student can view active notices feed (200 OK)")
    void getActiveNotices_withStudentRole_shouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/notices")
                        .param("audience", "STUDENTS")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @WithMockUser(username = "parent_user", roles = {"PARENT"})
    @DisplayName("Parent can view official school holidays (200 OK)")
    void getHolidays_withParentRole_shouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/calendar/holidays")
                        .param("academicYearId", testYear.getId().toString())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());
    }
}
