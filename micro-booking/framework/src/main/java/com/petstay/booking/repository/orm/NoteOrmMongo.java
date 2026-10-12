package com.petstay.booking.repository.orm;

import java.time.Instant;

public record NoteOrmMongo(
        String authorName,
        String text,
        Instant createdAt
) {
}
