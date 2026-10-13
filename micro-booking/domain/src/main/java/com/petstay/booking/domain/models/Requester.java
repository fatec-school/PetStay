package com.petstay.booking.domain.models;

import com.petstay.booking.domain.models.enumerable.Role;

public record Requester(
        String userId,
        String name,
        Role role
) {
    public boolean isClient() {
        return role == Role.CLIENT;
    }

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    public boolean isStaff() {
        return role == Role.EMPLOYEE || role == Role.ADMIN;
    }
}
