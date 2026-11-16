package com.school.management.modules.identity;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.identity.domain.UserStatus;
import com.school.management.modules.identity.dto.CreateUserRequestDto;
import com.school.management.modules.identity.dto.UpdateUserStatusRequestDto;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Set;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("Negative Security: Unauthenticated request to /api/v1/users must return 401")
    void unauthenticatedRequestToUsers_returns401() throws Exception {
        mockMvc.perform(get("/users"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "student_user", authorities = {"ROLE_STUDENT"})
    @DisplayName("Negative Security: User without USER_READ authority must return 403 Forbidden")
    void unauthorizedUser_cannotListUsers_returns403() throws Exception {
        mockMvc.perform(get("/users"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
    }

    @Test
    @WithMockUser(username = "admin_user", authorities = {"ROLE_ADMIN", "USER_READ", "USER_CREATE"})
    @DisplayName("Positive Security: Admin with USER_READ authority can list users")
    void adminUser_canListUsers_returns200() throws Exception {
        mockMvc.perform(get("/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray());
    }

    @Test
    @WithMockUser(username = "teacher_user", authorities = {"ROLE_TEACHER", "STUDENT_READ"})
    @DisplayName("Negative Security: Teacher cannot create user accounts without USER_CREATE")
    void teacherCannotCreateUser_returns403() throws Exception {
        CreateUserRequestDto request = CreateUserRequestDto.builder()
                .username("new_test_user")
                .email("test@school.internal")
                .roleCodes(Set.of("ROLE_STUDENT"))
                .build();

        mockMvc.perform(post("/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "teacher_user", authorities = {"ROLE_TEACHER"})
    @DisplayName("Negative Security: Teacher cannot change user status without USER_UPDATE")
    void teacherCannotChangeUserStatus_returns403() throws Exception {
        UpdateUserStatusRequestDto request = UpdateUserStatusRequestDto.builder()
                .status(UserStatus.SUSPENDED)
                .reason("Disciplinary violation")
                .build();

        mockMvc.perform(patch("/users/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }
}
