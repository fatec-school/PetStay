package com.petstay.booking.domain.models;

import java.math.BigDecimal;

public record BookingAddon(
        String serviceId,
        String name,
        BigDecimal price,
        boolean done
) {
    public BookingAddon withDone(boolean value) {
        return new BookingAddon(serviceId, name, price, value);
    }
}
