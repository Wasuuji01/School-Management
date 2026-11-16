package com.school.management.modules.identity.service;

import com.school.management.common.exception.BusinessRuleException;
import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.common.response.PagedResponse;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.identity.domain.Role;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.domain.UserStatus;
import com.school.management.modules.identity.dto.*;
import com.school.management.modules.identity.repository.RoleRepository;
import com.school.management.modules.identity.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public UserService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserResponseDto> getUsers(String search, UserStatus status, String roleCode, Pageable pageable) {
        Page<User> page = userRepository.searchUsers(search, status, roleCode, pageable);
        return PagedResponse.from(page.map(UserResponseDto::fromEntity));
    }

    @Transactional(readOnly = true)
    public UserResponseDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return UserResponseDto.fromEntity(user);
    }

    @Transactional
    public UserResponseDto createUser(CreateUserRequestDto request, Long currentUserId, String clientIp) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("User", "username", request.getUsername());
        }

        if (request.getEmail() != null && !request.getEmail().isBlank() && userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("User", "email", request.getEmail());
        }

        Set<Role> roles = new HashSet<>();
        if (request.getRoleCodes() != null && !request.getRoleCodes().isEmpty()) {
            for (String roleCode : request.getRoleCodes()) {
                Role role = roleRepository.findByCode(roleCode)
                        .orElseThrow(() -> new ResourceNotFoundException("Role", "code", roleCode));
                roles.add(role);
            }
        } else {
            // Default to ROLE_STUDENT if no role specified
            roleRepository.findByCode("ROLE_STUDENT").ifPresent(roles::add);
        }

        String passwordHash = null;
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            passwordHash = passwordEncoder.encode(request.getPassword());
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .phone(request.getPhone())
                .passwordHash(passwordHash)
                .supabaseUid(request.getSupabaseUid())
                .status(passwordHash != null ? UserStatus.ACTIVE : UserStatus.INVITED)
                .roles(roles)
                .build();

        User savedUser = userRepository.save(user);

        auditLogService.logEvent(currentUserId, "USER_CREATE", "USER", savedUser.getId().toString(),
                "SUCCESS", "Created user " + savedUser.getUsername() + " with roles " + request.getRoleCodes(), clientIp);

        return UserResponseDto.fromEntity(savedUser);
    }

    @Transactional
    public UserResponseDto updateUser(Long id, UpdateUserRequestDto request, Long currentUserId, String clientIp) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        if (request.getEmail() != null && !request.getEmail().isBlank() && !request.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new DuplicateResourceException("User", "email", request.getEmail());
            }
            user.setEmail(request.getEmail());
        }

        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }

        User updatedUser = userRepository.save(user);

        auditLogService.logEvent(currentUserId, "USER_UPDATE", "USER", user.getId().toString(),
                "SUCCESS", "Updated contact details for " + user.getUsername(), clientIp);

        return UserResponseDto.fromEntity(updatedUser);
    }

    @Transactional
    public UserResponseDto updateUserStatus(Long id, UpdateUserStatusRequestDto request, Long currentUserId, String clientIp) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        // Prevent deactivation of primary admin account
        if ("admin".equalsIgnoreCase(user.getUsername()) && request.getStatus() != UserStatus.ACTIVE) {
            throw new BusinessRuleException("The root administrator account cannot be deactivated or suspended");
        }

        UserStatus oldStatus = user.getStatus();
        user.setStatus(request.getStatus());
        User updated = userRepository.save(user);

        String detail = String.format("Status transitioned from %s to %s. Reason: %s",
                oldStatus, request.getStatus(), request.getReason() != null ? request.getReason() : "N/A");

        auditLogService.logEvent(currentUserId, "USER_STATUS_CHANGE", "USER", user.getId().toString(),
                "SUCCESS", detail, clientIp);

        return UserResponseDto.fromEntity(updated);
    }

    @Transactional
    public UserResponseDto assignRoles(Long id, AssignRolesRequestDto request, Long currentUserId, String clientIp) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        Set<Role> newRoles = new HashSet<>();
        for (String code : request.getRoleCodes()) {
            Role role = roleRepository.findByCode(code)
                    .orElseThrow(() -> new ResourceNotFoundException("Role", "code", code));
            newRoles.add(role);
        }

        // Prevent stripping ROLE_ADMIN from root admin
        if ("admin".equalsIgnoreCase(user.getUsername())) {
            boolean hasAdmin = newRoles.stream().anyMatch(r -> "ROLE_ADMIN".equals(r.getCode()));
            if (!hasAdmin) {
                throw new BusinessRuleException("Cannot remove ROLE_ADMIN from root administrator");
            }
        }

        user.setRoles(newRoles);
        User updated = userRepository.save(user);

        auditLogService.logEvent(currentUserId, "ROLE_ASSIGNMENT", "USER", user.getId().toString(),
                "SUCCESS", "Assigned roles: " + request.getRoleCodes(), clientIp);

        return UserResponseDto.fromEntity(updated);
    }
}
