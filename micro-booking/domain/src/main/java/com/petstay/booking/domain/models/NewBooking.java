package com.petstay.booking.domain.models;

import java.time.LocalDate;
import java.util.List;

public record NewBooking(
        String petId,
        String stayId,
        LocalDate startDate,
        LocalDate endDate,
        List<String> addonIds,
        boolean simulateRejection
) {
}
