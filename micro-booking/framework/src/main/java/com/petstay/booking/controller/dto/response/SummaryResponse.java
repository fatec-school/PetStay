package com.petstay.booking.controller.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SummaryResponse(
        LocalDate date,
        int capacity,
        int bookedOnDay,
        int occupancyPercent,
        long pendingBookings,
        long confirmedBookingsInMonth,
        BigDecimal expectedRevenueInMonth
) {
}
