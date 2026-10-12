package com.petstay.booking.domain.services;

import com.petstay.booking.domain.exceptions.BusinessRuleException;
import com.petstay.booking.domain.exceptions.ForbiddenException;
import com.petstay.booking.domain.exceptions.NotFoundException;
import com.petstay.booking.domain.integration.BookingEventPublisher;
import com.petstay.booking.domain.irepositories.BookingRepository;
import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.BookingAddon;
import com.petstay.booking.domain.models.Note;
import com.petstay.booking.domain.models.Requester;
import com.petstay.booking.domain.models.enumerable.BookingStatus;
import com.petstay.booking.domain.models.enumerable.StayStage;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

public class ScheduleService {

    private final BookingRepository bookingRepository;
    private final BookingEventPublisher eventPublisher;
    private final Clock clock;

    public ScheduleService(BookingRepository bookingRepository, BookingEventPublisher eventPublisher, Clock clock) {
        this.bookingRepository = bookingRepository;
        this.eventPublisher = eventPublisher;
        this.clock = clock;
    }

    public List<Booking> schedule(LocalDate date, Requester requester) {
        requireStaff(requester);
        LocalDate day = date == null ? LocalDate.now(clock) : date;
        return bookingRepository.listConfirmedOnDate(day).stream()
                .sorted(Comparator.comparing(Booking::petName))
                .toList();
    }

    public Booking checkIn(String bookingId, Requester requester) {
        Booking booking = findConfirmed(bookingId, requester);
        if (booking.stage() != StayStage.WAITING) {
            throw new BusinessRuleException(booking.petName() + " já fez check-in.");
        }
        Booking checkedIn = bookingRepository.save(booking.withStage(StayStage.CHECKED_IN, Instant.now(clock)));
        return notifyIfReady(checkedIn);
    }

    public Booking checkOut(String bookingId, Requester requester) {
        Booking booking = findConfirmed(bookingId, requester);
        if (booking.stage() != StayStage.CHECKED_IN) {
            throw new BusinessRuleException("O check-out só pode ser feito depois do check-in.");
        }
        return bookingRepository.save(booking.withStage(StayStage.CHECKED_OUT, Instant.now(clock)));
    }

    public Booking markAddon(String bookingId, String serviceId, boolean done, Requester requester) {
        Booking booking = findConfirmed(bookingId, requester);
        if (booking.addons().stream().noneMatch(a -> a.serviceId().equals(serviceId))) {
            throw new NotFoundException("Adicional não contratado nesta reserva.");
        }
        List<BookingAddon> addons = booking.addons().stream()
                .map(a -> a.serviceId().equals(serviceId) ? a.withDone(done) : a)
                .toList();
        Booking updated = bookingRepository.save(booking.withAddons(addons, Instant.now(clock)));
        return notifyIfReady(updated);
    }

    public Booking addNote(String bookingId, String text, Requester requester) {
        Booking booking = findConfirmed(bookingId, requester);
        if (text == null || text.isBlank()) {
            throw new BusinessRuleException("Escreva a observação.");
        }
        Instant now = Instant.now(clock);
        Note note = new Note(requester.name(), text.trim(), now);
        return bookingRepository.save(booking.withNote(note, now));
    }

    private Booking notifyIfReady(Booking booking) {
        if (booking.stage() != StayStage.CHECKED_IN || booking.readyNotified()
                || booking.addons().isEmpty() || !booking.addonsDone()) {
            return booking;
        }
        Booking notified = bookingRepository.save(booking.withReadyNotified(Instant.now(clock)));
        eventPublisher.publishPetReady(notified);
        return notified;
    }

    private Booking findConfirmed(String bookingId, Requester requester) {
        requireStaff(requester);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Reserva não encontrada."));
        if (booking.status() != BookingStatus.CONFIRMED) {
            throw new BusinessRuleException("A reserva não está confirmada.");
        }
        return booking;
    }

    private void requireStaff(Requester requester) {
        if (!requester.isStaff()) {
            throw new ForbiddenException("Acesso restrito à equipe do hotel.");
        }
    }
}
