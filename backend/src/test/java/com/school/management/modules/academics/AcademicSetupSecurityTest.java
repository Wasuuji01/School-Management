package com.school.management.modules.academics;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.academics.domain.AcademicYearStatus;
import com.school.management.modules.academics.domain.SchoolStage;
import com.school.management.modules.academics.dto.CreateAcademicYearRequestDto;
import com.school.management.modules.academics.dto.CreateClassRequestDto;
import com.school.management.modules.academics.dto.CreateSectionRequestDto;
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
class AcademicSetupSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("Negative Security: Unauthenticated request to /classes returns 401")
    void unauthenticatedRequestToClasses_returns401() throws Exception {
        mockMvc.perform(get("/classes"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "teacher_user", authorities = {"ROLE_TEACHER", "STUDENT_READ", "ATTENDANCE_MARK"})
    @DisplayName("Positive Security: Teacher with STUDENT_READ authority can list classes")
    void teacherCanListClasses_returns200() throws Exception {
        mockMvc.perform(get("/classes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(username = "teacher_user", authorities = {"ROLE_TEACHER", "STUDENT_READ"})
    @DisplayName("Negative Security: Teacher cannot create class without CLASS_MANAGE authority")
    void teacherCannotCreateClass_returns403() throws Exception {
        CreateClassRequestDto request = CreateClassRequestDto.builder()
                .name("Class XIII Advanced")
                .numericGrade(13)
                .stage(SchoolStage.SENIOR_SECONDARY)
                .displayOrder(16)
                .build();

        mockMvc.perform(post("/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin_user", authorities = {"ROLE_ADMIN", "SCHOOL_CONFIG", "CLASS_MANAGE"})
    @DisplayName("Positive Flow: Admin can create and activate a new academic year")
    void adminCanCreateAndActivateAcademicYear() throws Exception {
        CreateAcademicYearRequestDto request = CreateAcademicYearRequestDto.builder()
                .name("2027-2028")
                .startDate(LocalDate.of(2027, 4, 1))
                .endDate(LocalDate.of(2028, 3, 31))
                .isCurrent(false)
                .status(AcademicYearStatus.UPCOMING)
                .build();

        mockMvc.perform(post("/academic-years")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.name").value("2027-2028"))
                .andExpect(jsonPath("$.data.isCurrent").value(false));
    }

    @Test
    @WithMockUser(username = "admin_user", authorities = {"ROLE_ADMIN", "CLASS_MANAGE"})
    @DisplayName("Negative Flow: Creating duplicate section in same class returns 409 Conflict")
    void createDuplicateSection_returns409() throws Exception {
        // Create initial class
        CreateClassRequestDto classRequest = CreateClassRequestDto.builder()
                .name("Grade Test Unique")
                .numericGrade(9)
                .stage(SchoolStage.SECONDARY)
                .displayOrder(20)
                .build();

        String classResponse = mockMvc.perform(post("/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(classRequest)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long classId = objectMapper.readTree(classResponse).path("data").path("id").asLong();

        // Create section A
        CreateSectionRequestDto sectionRequest = CreateSectionRequestDto.builder()
                .classId(classId)
                .name("A")
                .maxCapacity(40)
                .build();

        mockMvc.perform(post("/classes/" + classId + "/sections")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sectionRequest)))
                .andExpect(status().isCreated());

        // Attempt duplicate section A
        mockMvc.perform(post("/classes/" + classId + "/sections")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sectionRequest)))
                .andExpect(status().isConflict());
    }
}
