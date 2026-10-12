package com.petstay.booking.domain.models;

import java.time.LocalDate;

public record DayAvailability(
        LocalDate date,
        int capacity,
        int booked,
        int remaining
) {
}
