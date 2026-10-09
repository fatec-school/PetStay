package com.petstay.auth.domain.integration;

public interface PasswordHasher {
    String hash(String password);

    boolean matches(String password, String passwordHash);
}
