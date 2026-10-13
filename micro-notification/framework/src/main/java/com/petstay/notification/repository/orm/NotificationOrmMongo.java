package com.petstay.notification.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(value = "notification")
public record NotificationOrmMongo(
        @Id
        String id,
        @Indexed
        String userId,
        String type,
        String title,
        String message,
        String bookingId,
        boolean read,
        Instant createdAt
) {
}
