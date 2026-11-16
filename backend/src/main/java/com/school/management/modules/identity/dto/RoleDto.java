package com.school.management.modules.identity.dto;

import com.school.management.modules.identity.domain.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoleDto {
    private Long id;
    private String code;
    private String name;
    private String description;
    private boolean systemRole;
    private Set<PermissionDto> permissions;

    public static RoleDto fromEntity(Role r) {
        return RoleDto.builder()
                .id(r.getId())
                .code(r.getCode())
                .name(r.getName())
                .description(r.getDescription())
                .systemRole(r.isSystemRole())
                .permissions(r.getPermissions() != null
                        ? r.getPermissions().stream().map(PermissionDto::fromEntity).collect(Collectors.toSet())
                        : Set.of())
                .build();
    }
}
