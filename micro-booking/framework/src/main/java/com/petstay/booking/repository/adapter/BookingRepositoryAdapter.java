package com.petstay.booking.repository.adapter;

import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.BookingAddon;
import com.petstay.booking.domain.models.Note;
import com.petstay.booking.domain.models.enumerable.BookingStatus;
import com.petstay.booking.domain.models.enumerable.CancellationReason;
import com.petstay.booking.domain.models.enumerable.StayStage;
import com.petstay.booking.repository.orm.AddonOrmMongo;
import com.petstay.booking.repository.orm.BookingOrmMongo;
import com.petstay.booking.repository.orm.NoteOrmMongo;

import java.util.List;

public class BookingRepositoryAdapter {
    private BookingRepositoryAdapter() {
    }

    public static Booking castOrm(BookingOrmMongo orm) {
        return new Booking(
                orm.id(),
                orm.clientId(),
                orm.clientName(),
                orm.petId(),
                orm.petName(),
                orm.stayId(),
                orm.stayName(),
                orm.startDate(),
                orm.endDate(),
                orm.addons() == null ? List.of() : orm.addons().stream()
                        .map(a -> new BookingAddon(a.serviceId(), a.name(), a.price(), a.done()))
                        .toList(),
                orm.totalPrice(),
                BookingStatus.valueOf(orm.status()),
                StayStage.valueOf(orm.stage()),
                orm.cancellationReason() == null ? null : CancellationReason.valueOf(orm.cancellationReason()),
                orm.notes() == null ? List.of() : orm.notes().stream()
                        .map(n -> new Note(n.authorName(), n.text(), n.createdAt()))
                        .toList(),
                orm.readyNotified(),
                orm.createdAt(),
                orm.updatedAt());
    }

    public static BookingOrmMongo castEntity(Booking entity) {
        return new BookingOrmMongo(
                entity.id(),
                entity.clientId(),
                entity.clientName(),
                entity.petId(),
                entity.petName(),
                entity.stayId(),
                entity.stayName(),
                entity.startDate(),
                entity.endDate(),
                entity.addons().stream()
                        .map(a -> new AddonOrmMongo(a.serviceId(), a.name(), a.price(), a.done()))
                        .toList(),
                entity.totalPrice(),
                entity.status().name(),
                entity.stage().name(),
                entity.cancellationReason() == null ? null : entity.cancellationReason().name(),
                entity.notes().stream()
                        .map(n -> new NoteOrmMongo(n.authorName(), n.text(), n.createdAt()))
                        .toList(),
                entity.readyNotified(),
                entity.createdAt(),
                entity.updatedAt());
    }
}
