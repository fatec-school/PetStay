package com.petstay.payment.event.dto;

public record PaymentRejectedEvent(
        String bookingId,
        String paymentId,
        String reason
) {
}
