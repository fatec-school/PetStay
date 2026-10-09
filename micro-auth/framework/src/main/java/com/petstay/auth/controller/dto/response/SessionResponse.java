package com.petstay.auth.controller.dto.response;

public record SessionResponse(
        String token,
        UserResponse user
) {
}
