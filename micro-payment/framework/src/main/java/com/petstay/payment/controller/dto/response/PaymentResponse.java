package com.petstay.payment.controller.dto.response;

import com.petstay.payment.domain.models.enumerable.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record PaymentResponse(
        String id,
        String bookingId,
        String clientId,
        BigDecimal amount,
        PaymentStatus status,
        String reason,
        Instant processedAt
) {
}
