package com.petstay.auth.controller.adapter;

import com.petstay.auth.domain.exceptions.ForbiddenException;
import com.petstay.auth.domain.models.Requester;
import com.petstay.auth.domain.models.enumerable.Role;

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
