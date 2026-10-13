package com.petstay.booking.controller.dto.response;

import java.time.LocalDate;

public record DayAvailabilityResponse(
        LocalDate date,
        int capacity,
        int booked,
        int remaining
) {
}
