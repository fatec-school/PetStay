package com.petstay.payment.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Document(value = "payment")
public record PaymentOrmMongo(
        @Id
        String id,
        @Indexed(unique = true)
        String bookingId,
        String clientId,
        BigDecimal amount,
        String status,
        String reason,
        Instant processedAt
) {
}
