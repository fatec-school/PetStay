package com.petstay.booking.domain.services;

import com.petstay.booking.domain.exceptions.ForbiddenException;
import com.petstay.booking.domain.irepositories.BookingRepository;
import com.petstay.booking.domain.irepositories.CapacityRepository;
import com.petstay.booking.domain.irepositories.OccupancyRepository;
import com.petstay.booking.domain.models.AdminSummary;
import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.DayAvailability;
import com.petstay.booking.domain.models.Requester;
import com.petstay.booking.domain.models.enumerable.BookingStatus;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

public class ReportService {

    private final BookingRepository bookingRepository;
    private final OccupancyRepository occupancyRepository;
    private final CapacityRepository capacityRepository;
    private final AvailabilityService availabilityService;
    private final Clock clock;

    public ReportService(
            BookingRepository bookingRepository,
            OccupancyRepository occupancyRepository,
            CapacityRepository capacityRepository,
            AvailabilityService availabilityService,
            Clock clock) {
        this.bookingRepository = bookingRepository;
        this.occupancyRepository = occupancyRepository;
        this.capacityRepository = capacityRepository;
        this.availabilityService = availabilityService;
        this.clock = clock;
    }

    public AdminSummary summary(LocalDate date, Requester requester) {
        requireAdmin(requester);
        LocalDate day = date == null ? LocalDate.now(clock) : date;
        int capacity = capacityRepository.find();
        int booked = occupancyRepository.findPeriod(day, day).getOrDefault(day, 0);

        YearMonth month = YearMonth.from(day);
        List<Booking> confirmed = bookingRepository.listConfirmedStartingBetween(month.atDay(1),
                month.atEndOfMonth());
        BigDecimal revenue = confirmed.stream()
                .map(Booking::totalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new AdminSummary(
                day,
                capacity,
                booked,
                capacity == 0 ? 0 : Math.round(booked * 100f / capacity),
                bookingRepository.countByStatus(BookingStatus.PENDING),
                confirmed.size(),
                revenue);
    }

    public List<DayAvailability> occupancy(LocalDate start, LocalDate end, Requester requester) {
        requireAdmin(requester);
        return availabilityService.period(start, end);
    }

    private void requireAdmin(Requester requester) {
        if (!requester.isAdmin()) {
            throw new ForbiddenException("Relatórios são restritos aos administradores.");
        }
    }
}
