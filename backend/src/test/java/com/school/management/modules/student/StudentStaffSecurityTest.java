package com.school.management.modules.student;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.SchoolStage;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.staff.domain.Department;
import com.school.management.modules.staff.domain.EmploymentType;
import com.school.management.modules.staff.dto.CreateStaffRequestDto;
import com.school.management.modules.staff.dto.CreateTeacherAllocationDto;
import com.school.management.modules.student.domain.Gender;
import com.school.management.modules.student.dto.CreateStudentRequestDto;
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

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentStaffSecurityTest {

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

    private Long testClassId;
    private Long testSectionId;
    private Long testYearId;

    @BeforeEach
    void setupTestData() {
        AcademicYear year = academicYearRepository.findByName("2026-2027")
                .orElseGet(() -> academicYearRepository.save(
                        AcademicYear.builder()
                                .name("2026-2027")
                                .startDate(LocalDate.of(2026, 4, 1))
                                .endDate(LocalDate.of(2027, 3, 31))
                                .isCurrent(true)
                                .build()
                ));
        testYearId = year.getId();

        SchoolClass cls = classRepository.findByName("Test Class Primary")
                .orElseGet(() -> classRepository.save(
                        SchoolClass.builder()
                                .name("Test Class Primary")
                                .numericGrade(1)
                                .stage(SchoolStage.FOUNDATIONAL)
                                .displayOrder(1)
                                .build()
                ));
        testClassId = cls.getId();

        Section sec = sectionRepository.findBySchoolClassIdAndName(testClassId, "A")
                .orElseGet(() -> sectionRepository.save(
                        Section.builder()
                                .schoolClass(cls)
                                .name("A")
                                .maxCapacity(40)
                                .build()
                ));
        testSectionId = sec.getId();
    }

    @Test
    @DisplayName("Negative Security: Unauthenticated request to /students returns 401")
    void unauthenticatedRequestToStudents_returns401() throws Exception {
        mockMvc.perform(get("/students"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "receptionist_user", authorities = {"ROLE_RECEPTIONIST", "STUDENT_READ"})
    @DisplayName("Positive Security: Receptionist with STUDENT_READ authority can list students")
    void receptionistCanListStudents_returns200() throws Exception {
        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(username = "receptionist_user", authorities = {"ROLE_RECEPTIONIST", "STUDENT_READ"})
    @DisplayName("Negative Security: Receptionist cannot allocate teachers without TEACHER_ASSIGN authority")
    void receptionistCannotAllocateTeacher_returns403() throws Exception {
        CreateTeacherAllocationDto request = CreateTeacherAllocationDto.builder()
                .staffId(1L)
                .classId(testClassId)
                .sectionId(testSectionId)
                .academicYearId(testYearId)
                .build();

        mockMvc.perform(post("/staff/allocations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin_user", authorities = {"ROLE_ADMIN", "STUDENT_WRITE"})
    @DisplayName("Positive Flow: Admin can enroll student with guardian details")
    void adminCanEnrollStudent_returns201() throws Exception {
        CreateStudentRequestDto request = CreateStudentRequestDto.builder()
                .admissionNumber("ADM-TEST-" + System.currentTimeMillis())
                .rollNumber("01")
                .firstName("Kabir")
                .lastName("Kapoor")
                .dateOfBirth(LocalDate.of(2017, 5, 20))
                .gender(Gender.MALE)
                .admissionDate(LocalDate.of(2026, 4, 1))
                .classId(testClassId)
                .sectionId(testSectionId)
                .academicYearId(testYearId)
                .parentFirstName("Sunil")
                .parentLastName("Kapoor")
                .parentPhone("9988776655")
                .build();

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.firstName").value("Kabir"))
                .andExpect(jsonPath("$.data.fullName").value("Kabir Kapoor"));
    }

    @Test
    @WithMockUser(username = "admin_user", authorities = {"ROLE_ADMIN", "STAFF_WRITE"})
    @DisplayName("Negative Flow: Creating staff with duplicate employee code returns 409 Conflict")
    void duplicateStaffCode_returns409() throws Exception {
        String empCode = "EMP-TEST-" + System.currentTimeMillis();

        CreateStaffRequestDto staffRequest = CreateStaffRequestDto.builder()
                .employeeCode(empCode)
                .firstName("Arun")
                .lastName("Verma")
                .gender(Gender.MALE)
                .dateOfBirth(LocalDate.of(1985, 3, 10))
                .designation("TGT Computer Science")
                .department(Department.ACADEMIC)
                .employmentType(EmploymentType.PERMANENT)
                .dateOfJoining(LocalDate.of(2020, 1, 15))
                .phone("9876540011")
                .email("arun." + System.currentTimeMillis() + "@school.internal")
                .build();

        mockMvc.perform(post("/staff")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(staffRequest)))
                .andExpect(status().isCreated());

        // Attempt duplicate employee code with different email
        staffRequest.setEmail("different." + System.currentTimeMillis() + "@school.internal");
        mockMvc.perform(post("/staff")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(staffRequest)))
                .andExpect(status().isConflict());
    }
}
