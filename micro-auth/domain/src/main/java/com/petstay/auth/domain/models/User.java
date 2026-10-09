package com.petstay.auth.domain.models;

import com.petstay.auth.domain.models.enumerable.Role;

import java.time.Instant;

public record User(
        String id,
        String name,
        String email,
        String passwordHash,
        Role role,
        Instant createdAt
) {
    public User withData(String newName, Role newRole) {
        return new User(id, newName, email, passwordHash, newRole, createdAt);
    }
}
