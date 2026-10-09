package com.petstay.auth.controller.dto.request;

import com.petstay.auth.domain.models.enumerable.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateUserRequest(
        @NotBlank @Size(max = 80) String name,
        @NotNull Role role
) {
}
