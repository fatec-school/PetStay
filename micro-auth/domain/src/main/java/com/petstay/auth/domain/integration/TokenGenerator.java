package com.petstay.auth.domain.integration;

import com.petstay.auth.domain.models.User;

public interface TokenGenerator {
    String generate(User user);
}
