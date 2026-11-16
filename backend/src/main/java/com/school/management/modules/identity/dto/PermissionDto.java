package com.school.management.modules.identity.dto;

import com.school.management.modules.identity.domain.Permission;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PermissionDto {
    private Long id;
    private String code;
    private String module;
    private String description;

    public static PermissionDto fromEntity(Permission p) {
        return PermissionDto.builder()
                .id(p.getId())
                .code(p.getCode())
                .module(p.getModule())
                .description(p.getDescription())
                .build();
    }
}
