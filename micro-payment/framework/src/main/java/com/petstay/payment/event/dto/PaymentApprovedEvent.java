package com.petstay.payment.event.dto;

import java.math.BigDecimal;

public record PaymentApprovedEvent(
        String bookingId,
        String paymentId,
        BigDecimal amount
) {
}
