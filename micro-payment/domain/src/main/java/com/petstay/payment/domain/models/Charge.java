package com.petstay.payment.domain.models;

import java.math.BigDecimal;

public record Charge(
        String bookingId,
        String clientId,
        BigDecimal amount,
        boolean simulateRejection
) {
}
