package com.petstay.booking.event.dto;

public record PaymentRejectedEvent(
        String bookingId,
        String paymentId,
        String reason
) {
}
