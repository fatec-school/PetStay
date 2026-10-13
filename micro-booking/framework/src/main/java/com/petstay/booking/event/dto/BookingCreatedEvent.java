package com.petstay.booking.event.dto;

import java.math.BigDecimal;

public record BookingCreatedEvent(
        String bookingId,
        String clientId,
        BigDecimal amount,
        boolean simulateRejection
) {
}
