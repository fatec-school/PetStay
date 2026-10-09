package com.petstay.auth.controller.adapter;

import com.petstay.auth.controller.dto.response.SessionResponse;
import com.petstay.auth.controller.dto.response.UserResponse;
import com.petstay.auth.domain.models.Session;
import com.petstay.auth.domain.models.User;

public class UserControllerAdapter {
    private UserControllerAdapter() {
    }

    public static UserResponse castResponse(User user) {
        return new UserResponse(
                user.id(),
                user.name(),
                user.email(),
                user.role(),
                user.createdAt());
    }

    public static SessionResponse castResponse(Session session) {
        return new SessionResponse(
                session.token(),
                castResponse(session.user())
        );
    }
}
