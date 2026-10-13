package com.petstay.booking.controller.dto.response;

import java.time.Instant;

public record NoteResponse(
        String authorName,
        String text,
        Instant createdAt
) {
}
