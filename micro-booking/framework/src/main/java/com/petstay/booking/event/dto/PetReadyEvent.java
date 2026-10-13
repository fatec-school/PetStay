package com.petstay.booking.event.dto;

public record PetReadyEvent(
        String bookingId,
        String clientId,
        String petName
) {
}
