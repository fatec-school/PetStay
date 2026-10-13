package com.petstay.booking.controller.adapter;

import com.petstay.booking.controller.dto.request.BookingRequest;
import com.petstay.booking.controller.dto.response.AddonResponse;
import com.petstay.booking.controller.dto.response.BookingResponse;
import com.petstay.booking.controller.dto.response.NoteResponse;
import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.NewBooking;

public class BookingControllerAdapter {
    private BookingControllerAdapter() {
    }

    public static NewBooking castRequest(BookingRequest request) {
        return new NewBooking(
                request.petId(),
                request.stayId(),
                request.startDate(),
                request.endDate(),
                request.addonIds(),
                Boolean.TRUE.equals(request.simulateRejection()));
    }

    public static BookingResponse castResponse(Booking booking) {
        return new BookingResponse(
                booking.id(),
                booking.clientId(),
                booking.clientName(),
                booking.petId(),
                booking.petName(),
                booking.stayId(),
                booking.stayName(),
                booking.startDate(),
                booking.endDate(),
                booking.addons().stream()
                        .map(a -> new AddonResponse(a.serviceId(), a.name(), a.price(), a.done()))
                        .toList(),
                booking.totalPrice(),
                booking.status(),
                booking.stage(),
                booking.cancellationReason(),
                booking.notes().stream()
                        .map(n -> new NoteResponse(n.authorName(), n.text(), n.createdAt()))
                        .toList(),
                booking.createdAt(),
                booking.updatedAt());
    }
}
