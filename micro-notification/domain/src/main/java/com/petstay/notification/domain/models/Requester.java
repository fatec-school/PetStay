package com.petstay.notification.domain.models;

import com.petstay.notification.domain.models.enumerable.Role;

public record Requester(
        String userId,
        Role role
) {
}
