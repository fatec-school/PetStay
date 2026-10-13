package com.petstay.booking.event.dto;

import java.time.LocalDate;

public record BookingConfirmedEvent(
        String bookingId,
        String clientId,
        String petName,
        LocalDate startDate,
        LocalDate endDate
) {
}
