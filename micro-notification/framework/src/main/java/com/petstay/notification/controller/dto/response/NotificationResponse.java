package com.petstay.notification.controller.dto.response;

import com.petstay.notification.domain.models.enumerable.NotificationType;

import java.time.Instant;

public record NotificationResponse(
        String id,
        NotificationType type,
        String title,
        String message,
        String bookingId,
        boolean read,
        Instant createdAt
) {
}
