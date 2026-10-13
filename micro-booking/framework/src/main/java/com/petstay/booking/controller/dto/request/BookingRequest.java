package com.petstay.booking.controller.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record BookingRequest(
        @NotBlank String petId,
        @NotBlank String stayId,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        List<String> addonIds,
        Boolean simulateRejection
) {
}
