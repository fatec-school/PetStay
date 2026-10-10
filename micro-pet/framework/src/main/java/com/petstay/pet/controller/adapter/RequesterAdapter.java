package com.petstay.pet.controller.adapter;

import com.petstay.pet.domain.exceptions.ForbiddenException;
import com.petstay.pet.domain.models.Requester;
import com.petstay.pet.domain.models.enumerable.Role;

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
