package com.petstay.booking.domain.irepositories;

import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.enumerable.BookingStatus;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository {
    Booking save(Booking booking);

    Optional<Booking> findById(String id);

    List<Booking> listByClient(String clientId);

    List<Booking> listConfirmedOnDate(LocalDate date);

    List<Booking> listConfirmedStartingBetween(LocalDate start, LocalDate end);

    boolean existsActiveForPetInPeriod(String petId, LocalDate start, LocalDate end);

    long countByStatus(BookingStatus status);
}
