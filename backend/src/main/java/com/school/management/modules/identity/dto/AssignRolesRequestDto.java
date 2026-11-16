package com.school.management.modules.identity.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignRolesRequestDto {

    @NotEmpty(message = "At least one role must be assigned")
    private Set<String> roleCodes;
}
