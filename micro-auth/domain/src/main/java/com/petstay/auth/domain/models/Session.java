package com.petstay.auth.domain.models;

public record Session(
        String token,
        User user
) {
}
