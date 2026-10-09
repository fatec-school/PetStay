package com.petstay.auth.domain.models;

import com.petstay.auth.domain.models.enumerable.Role;

public record Requester(
        String userId,
        Role role
) {
    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}
