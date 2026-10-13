package com.petstay.booking.controller.adapter;

import com.petstay.booking.controller.dto.response.DayAvailabilityResponse;
import com.petstay.booking.controller.dto.response.SummaryResponse;
import com.petstay.booking.domain.models.AdminSummary;
import com.petstay.booking.domain.models.DayAvailability;

public class ReportControllerAdapter {
    private ReportControllerAdapter() {
    }

    public static DayAvailabilityResponse castAvailability(DayAvailability day) {
        return new DayAvailabilityResponse(day.date(), day.capacity(), day.booked(), day.remaining());
    }

    public static SummaryResponse castSummary(AdminSummary summary) {
        return new SummaryResponse(
                summary.date(),
                summary.capacity(),
                summary.bookedOnDay(),
                summary.occupancyPercent(),
                summary.pendingBookings(),
                summary.confirmedBookingsInMonth(),
                summary.expectedRevenueInMonth());
    }
}
