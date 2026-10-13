package com.petstay.booking.event.dto;

import java.math.BigDecimal;

public record PaymentApprovedEvent(
        String bookingId,
        String paymentId,
        BigDecimal amount
) {
}
