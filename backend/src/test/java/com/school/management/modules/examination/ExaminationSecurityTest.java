package com.school.management.modules.examination;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.academics.domain.*;
import com.school.management.modules.academics.repository.*;
import com.school.management.modules.examination.domain.*;
import com.school.management.modules.examination.dto.*;
import com.school.management.modules.examination.repository.*;
import com.school.management.modules.student.domain.Gender;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.domain.StudentCategory;
import com.school.management.modules.student.domain.StudentStatus;
import com.school.management.modules.student.repository.StudentRepository;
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
import java.util.List;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ExaminationSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ExamTermRepository examTermRepository;

    @Autowired
    private ExamAssessmentRepository examAssessmentRepository;

    @Autowired
    private StudentMarksRepository studentMarksRepository;

    @Autowired
    private StudentReportCardRepository studentReportCardRepository;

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

    private AcademicYear testYear;
    private SchoolClass testClass;
    private Section testSection;
    private Subject testSubject;
    private Student testStudent;
    private ExamTerm testTerm;
    private ExamAssessment testAssessment;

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
                .name("Class-Exam-" + suffix)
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
                .code("SUB-" + suffix)
                .name("Subject " + suffix)
                .subjectType(SubjectType.THEORY)
                .elective(false)
                .build());

        testStudent = studentRepository.save(Student.builder()
                .admissionNumber("ADM-EX-" + suffix)
                .firstName("TestExam")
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

        testTerm = examTermRepository.save(ExamTerm.builder()
                .academicYear(testYear)
                .name("Term-" + suffix)
                .code("T-" + suffix)
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusWeeks(2))
                .weightagePercentage(new BigDecimal("50.00"))
                .status(ExamTermStatus.ONGOING)
                .build());

        testAssessment = examAssessmentRepository.save(ExamAssessment.builder()
                .examTerm(testTerm)
                .schoolClass(testClass)
                .subject(testSubject)
                .assessmentName("Theory Exam")
                .assessmentType(AssessmentType.THEORY)
                .maxMarks(new BigDecimal("80.00"))
                .passMarks(new BigDecimal("26.40"))
                .weightagePercentage(new BigDecimal("80.00"))
                .build());
    }

    @Test
    @DisplayName("Unauthenticated request to exam terms should return 401")
    void unauthenticated_examTerms_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/exams/terms")
                        .param("academicYearId", testYear.getId().toString())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "teacher_user", roles = {"TEACHER"})
    @DisplayName("Teacher can retrieve exam terms (200)")
    void getExamTerms_withTeacherRole_shouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/exams/terms")
                        .param("academicYearId", testYear.getId().toString())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @WithMockUser(username = "teacher_user", roles = {"TEACHER"})
    @DisplayName("Teacher cannot create an exam term (403 Forbidden)")
    void createExamTerm_withTeacherRole_shouldReturn403() throws Exception {
        CreateExamTermDto dto = CreateExamTermDto.builder()
                .academicYearId(testYear.getId())
                .name("Unauthorized Term")
                .code("UNAUTH")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusWeeks(1))
                .build();

        mockMvc.perform(post("/api/v1/exams/terms")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    @DisplayName("Admin can create an exam term (201 Created)")
    void createExamTerm_withAdminRole_shouldReturn201() throws Exception {
        CreateExamTermDto dto = CreateExamTermDto.builder()
                .academicYearId(testYear.getId())
                .name("Admin Term")
                .code("ADM-TERM-" + UUID.randomUUID().toString().substring(0, 4))
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusWeeks(2))
                .weightagePercentage(new BigDecimal("40.00"))
                .build();

        mockMvc.perform(post("/api/v1/exams/terms")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Admin Term"));
    }

    @Test
    @WithMockUser(username = "teacher_user", roles = {"TEACHER"})
    @DisplayName("Teacher can batch record marks with auto CBSE grade computation (200)")
    void batchMarksEntry_withTeacherRole_shouldReturn200() throws Exception {
        BatchMarksEntryRequestDto request = BatchMarksEntryRequestDto.builder()
                .assessmentId(testAssessment.getId())
                .marksEntries(List.of(
                        BatchMarksEntryItemDto.builder()
                                .studentId(testStudent.getId())
                                .marksObtained(new BigDecimal("75.00"))
                                .absent(false)
                                .remarks("Well done")
                                .build()
                ))
                .build();

        // 75/80 = 93.75% -> A1 grade
        mockMvc.perform(post("/api/v1/exams/marks/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].studentId").value(testStudent.getId()))
                .andExpect(jsonPath("$.data[0].marksObtained").value(75.00))
                .andExpect(jsonPath("$.data[0].grade").value("A1"));
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student cannot enter marks (403 Forbidden)")
    void batchMarksEntry_withStudentRole_shouldReturn403() throws Exception {
        BatchMarksEntryRequestDto request = BatchMarksEntryRequestDto.builder()
                .assessmentId(testAssessment.getId())
                .marksEntries(List.of(
                        BatchMarksEntryItemDto.builder()
                                .studentId(testStudent.getId())
                                .marksObtained(new BigDecimal("80.00"))
                                .build()
                ))
                .build();

        mockMvc.perform(post("/api/v1/exams/marks/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "principal_user", roles = {"PRINCIPAL"})
    @DisplayName("Principal can compile and publish report cards (200)")
    void compileReportCards_withPrincipalRole_shouldReturn200() throws Exception {
        // Record student mark first
        studentMarksRepository.save(StudentMarks.builder()
                .assessment(testAssessment)
                .student(testStudent)
                .marksObtained(new BigDecimal("72.00"))
                .grade("A2")
                .absent(false)
                .build());

        mockMvc.perform(post("/api/v1/exams/report-cards/compile")
                        .param("termId", testTerm.getId().toString())
                        .param("classId", testClass.getId().toString())
                        .param("sectionId", testSection.getId().toString())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].studentId").value(testStudent.getId()))
                .andExpect(jsonPath("$.data[0].published").value(true));
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student can view full CBSE Report Card (200)")
    void getFullCBSEReportCard_withStudentRole_shouldReturn200() throws Exception {
        // Prepare mark and report card
        studentMarksRepository.save(StudentMarks.builder()
                .assessment(testAssessment)
                .student(testStudent)
                .marksObtained(new BigDecimal("76.00"))
                .grade("A1")
                .absent(false)
                .build());

        studentReportCardRepository.save(StudentReportCard.builder()
                .examTerm(testTerm)
                .student(testStudent)
                .schoolClass(testClass)
                .section(testSection)
                .totalMarksObtained(new BigDecimal("76.00"))
                .maxPossibleMarks(new BigDecimal("80.00"))
                .percentage(new BigDecimal("95.00"))
                .overallGrade("A1")
                .cgpa(new BigDecimal("10.0"))
                .classRank(1)
                .attendanceDaysPresent(88)
                .totalWorkingDays(90)
                .published(true)
                .resultStatus(ResultStatus.PASSED)
                .build());

        mockMvc.perform(get("/api/v1/exams/report-cards/full")
                        .param("termId", testTerm.getId().toString())
                        .param("studentId", testStudent.getId().toString())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.studentName").value("TestExam Student"))
                .andExpect(jsonPath("$.data.overallGrade").value("A1"))
                .andExpect(jsonPath("$.data.scholasticResults").isArray());
    }
}
