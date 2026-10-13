package com.petstay.payment.domain.models;

import com.petstay.payment.domain.models.enumerable.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record Payment(
        String id,
        String bookingId,
        String clientId,
        BigDecimal amount,
        PaymentStatus status,
        String reason,
        Instant processedAt
) {
    public boolean isApproved() {
        return status == PaymentStatus.APPROVED;
    }
}
