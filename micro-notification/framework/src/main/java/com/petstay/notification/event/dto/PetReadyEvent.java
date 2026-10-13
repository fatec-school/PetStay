package com.petstay.notification.event.dto;

public record PetReadyEvent(
        String bookingId,
        String clientId,
        String petName
) {
}
