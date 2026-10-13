package com.petstay.booking.controller.adapter;

import com.petstay.booking.domain.exceptions.ForbiddenException;
import com.petstay.booking.domain.models.Requester;
import com.petstay.booking.domain.models.enumerable.Role;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

public class RequesterAdapter {
    private RequesterAdapter() {
    }

    public static Requester castHeaders(String userId, String role, String name) {
        try {
            String decodedName = name == null ? "" : URLDecoder.decode(name, StandardCharsets.UTF_8);
            return new Requester(userId, decodedName, Role.valueOf(role));
        } catch (IllegalArgumentException e) {
            throw new ForbiddenException("Perfil de acesso inválido.");
        }
    }
}
