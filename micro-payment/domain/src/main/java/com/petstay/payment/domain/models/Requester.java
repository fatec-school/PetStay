package com.petstay.payment.domain.models;

import com.petstay.payment.domain.models.enumerable.Role;

public record Requester(
        String userId,
        Role role
) {
    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}
