package com.petstay.notification.domain.models;

import com.petstay.notification.domain.models.enumerable.NotificationType;

import java.time.Instant;

public record Notification(
        String id,
        String userId,
        NotificationType type,
        String title,
        String message,
        String bookingId,
        boolean read,
        Instant createdAt
) {
    public Notification markAsRead() {
        return new Notification(id, userId, type, title, message, bookingId, true, createdAt);
    }

    public boolean belongsTo(String otherUserId) {
        return userId.equals(otherUserId);
    }
}
