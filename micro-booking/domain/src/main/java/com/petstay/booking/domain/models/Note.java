package com.petstay.booking.domain.models;

import java.time.Instant;

public record Note(
        String authorName,
        String text,
        Instant createdAt
) {
}
