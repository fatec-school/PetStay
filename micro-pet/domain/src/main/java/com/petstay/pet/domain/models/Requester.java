package com.petstay.pet.domain.models;

import com.petstay.pet.domain.models.enumerable.Role;

public record Requester(
        String userId,
        Role role
) {
    public boolean isStaff() {
        return role == Role.EMPLOYEE || role == Role.ADMIN;
    }
}
