package com.petstay.auth.controller.dto.response;

import com.petstay.auth.domain.models.enumerable.Role;

import java.time.Instant;

public record UserResponse(
        String id,
        String name,
        String email,
        Role role,
        Instant createdAt
) {
}
