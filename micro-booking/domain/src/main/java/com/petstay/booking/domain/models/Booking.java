package com.petstay.booking.domain.models;

import com.petstay.booking.domain.models.enumerable.BookingStatus;
import com.petstay.booking.domain.models.enumerable.CancellationReason;
import com.petstay.booking.domain.models.enumerable.StayStage;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public record Booking(
        String id,
        String clientId,
        String clientName,
        String petId,
        String petName,
        String stayId,
        String stayName,
        LocalDate startDate,
        LocalDate endDate,
        List<BookingAddon> addons,
        BigDecimal totalPrice,
        BookingStatus status,
        StayStage stage,
        CancellationReason cancellationReason,
        List<Note> notes,
        boolean readyNotified,
        Instant createdAt,
        Instant updatedAt
) {
    public Booking {
        addons = List.copyOf(addons);
        notes = List.copyOf(notes);
    }

    public List<LocalDate> days() {
        return startDate.datesUntil(endDate.plusDays(1)).toList();
    }

    public boolean belongsTo(String userId) {
        return clientId.equals(userId);
    }

    public boolean isActive() {
        return status == BookingStatus.PENDING || status == BookingStatus.CONFIRMED;
    }

    public boolean addonsDone() {
        return addons.stream().allMatch(BookingAddon::done);
    }

    public Booking withStatus(BookingStatus newStatus, CancellationReason reason, Instant now) {
        return new Booking(id, clientId, clientName, petId, petName, stayId, stayName, startDate, endDate,
                addons, totalPrice, newStatus, stage, reason, notes, readyNotified, createdAt, now);
    }

    public Booking withStage(StayStage newStage, Instant now) {
        return new Booking(id, clientId, clientName, petId, petName, stayId, stayName, startDate, endDate,
                addons, totalPrice, status, newStage, cancellationReason, notes, readyNotified, createdAt, now);
    }

    public Booking withAddons(List<BookingAddon> newAddons, Instant now) {
        return new Booking(id, clientId, clientName, petId, petName, stayId, stayName, startDate, endDate,
                newAddons, totalPrice, status, stage, cancellationReason, notes, readyNotified, createdAt, now);
    }

    public Booking withNote(Note note, Instant now) {
        List<Note> newNotes = new ArrayList<>(notes);
        newNotes.add(note);
        return new Booking(id, clientId, clientName, petId, petName, stayId, stayName, startDate, endDate,
                addons, totalPrice, status, stage, cancellationReason, newNotes, readyNotified, createdAt, now);
    }

    public Booking withReadyNotified(Instant now) {
        return new Booking(id, clientId, clientName, petId, petName, stayId, stayName, startDate, endDate,
                addons, totalPrice, status, stage, cancellationReason, notes, true, createdAt, now);
    }
}
