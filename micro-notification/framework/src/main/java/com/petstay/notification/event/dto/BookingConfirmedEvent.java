package com.petstay.notification.event.dto;

import java.time.LocalDate;

public record BookingConfirmedEvent(
        String bookingId,
        String clientId,
        String petName,
        LocalDate startDate,
        LocalDate endDate
) {
}
