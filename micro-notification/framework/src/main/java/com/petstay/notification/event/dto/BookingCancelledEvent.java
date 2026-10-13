package com.petstay.notification.event.dto;

import java.time.LocalDate;

public record BookingCancelledEvent(
        String bookingId,
        String clientId,
        String petName,
        LocalDate startDate,
        LocalDate endDate,
        String reason
) {
}
