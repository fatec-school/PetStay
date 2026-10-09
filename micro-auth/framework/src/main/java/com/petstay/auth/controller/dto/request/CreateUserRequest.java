package com.petstay.auth.controller.dto.request;

import com.petstay.auth.domain.models.enumerable.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank @Size(max = 80) String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, max = 72) String password,
        @NotNull Role role
) {
}
