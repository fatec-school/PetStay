package com.petstay.booking.controller.dto.response;

import com.petstay.booking.domain.models.enumerable.BookingStatus;
import com.petstay.booking.domain.models.enumerable.CancellationReason;
import com.petstay.booking.domain.models.enumerable.StayStage;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record BookingResponse(
        String id,
        String clientId,
        String clientName,
        String petId,
        String petName,
        String stayId,
        String stayName,
        LocalDate startDate,
        LocalDate endDate,
        List<AddonResponse> addons,
        BigDecimal totalPrice,
        BookingStatus status,
        StayStage stage,
        CancellationReason cancellationReason,
        List<NoteResponse> notes,
        Instant createdAt,
        Instant updatedAt
) {
}
