package com.petstay.booking.domain.models;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AdminSummary(
        LocalDate date,
        int capacity,
        int bookedOnDay,
        int occupancyPercent,
        long pendingBookings,
        long confirmedBookingsInMonth,
        BigDecimal expectedRevenueInMonth
) {
}
