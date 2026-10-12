package com.petstay.booking.domain.integration;

import com.petstay.booking.domain.models.Booking;

public interface BookingEventPublisher {
    void publishCreated(Booking booking, boolean simulateRejection);

    void publishConfirmed(Booking booking);

    void publishCancelled(Booking booking);

    void publishPetReady(Booking booking);
}
