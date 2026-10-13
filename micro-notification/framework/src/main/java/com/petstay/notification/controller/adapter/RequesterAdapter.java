package com.petstay.notification.controller.adapter;

import com.petstay.notification.domain.exceptions.ForbiddenException;
import com.petstay.notification.domain.models.Requester;
import com.petstay.notification.domain.models.enumerable.Role;

public class RequesterAdapter {
    private RequesterAdapter() {
    }

    public static Requester castHeaders(String userId, String role) {
        try {
            return new Requester(userId, Role.valueOf(role));
        } catch (IllegalArgumentException e) {
            throw new ForbiddenException("Perfil de acesso inválido.");
        }
    }
}
