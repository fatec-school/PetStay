package com.petstay.auth.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(value = "user")
public record UserOrmMongo(
        @Id
        String id,
        String name,
        @Indexed(unique = true)
        String email,
        String passwordHash,
        String role,
        Instant createdAt
) {
}
