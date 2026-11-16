package com.school.management.modules.identity.dto;

import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.domain.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDto {
    private Long id;
    private String username;
    private String email;
    private String phone;
    private String supabaseUid;
    private UserStatus status;
    private Set<RoleDto> roles;
    private Set<String> permissions;
    private LocalDateTime lastLoginAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static UserResponseDto fromEntity(User user) {
        Set<RoleDto> roleDtos = user.getRoles() != null
                ? user.getRoles().stream().map(RoleDto::fromEntity).collect(Collectors.toSet())
                : Set.of();

        Set<String> allPermissions = new HashSet<>();
        if (user.getRoles() != null) {
            user.getRoles().forEach(r -> {
                if (r.getPermissions() != null) {
                    r.getPermissions().forEach(p -> allPermissions.add(p.getCode()));
                }
            });
        }

        return UserResponseDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .supabaseUid(user.getSupabaseUid())
                .status(user.getStatus())
                .roles(roleDtos)
                .permissions(allPermissions)
                .lastLoginAt(user.getLastLoginAt())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
