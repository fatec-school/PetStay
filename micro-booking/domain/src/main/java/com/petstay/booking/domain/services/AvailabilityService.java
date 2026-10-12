package com.petstay.booking.domain.services;

import com.petstay.booking.domain.exceptions.BusinessRuleException;
import com.petstay.booking.domain.irepositories.CapacityRepository;
import com.petstay.booking.domain.irepositories.OccupancyRepository;
import com.petstay.booking.domain.models.DayAvailability;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

public class AvailabilityService {

    private static final int MAX_QUERY_DAYS = 92;

    private final OccupancyRepository occupancyRepository;
    private final CapacityRepository capacityRepository;

    public AvailabilityService(OccupancyRepository occupancyRepository, CapacityRepository capacityRepository) {
        this.occupancyRepository = occupancyRepository;
        this.capacityRepository = capacityRepository;
    }

    public List<DayAvailability> month(YearMonth month) {
        return period(month.atDay(1), month.atEndOfMonth());
    }

    public List<DayAvailability> period(LocalDate start, LocalDate end) {
        if (start == null || end == null || end.isBefore(start)) {
            throw new BusinessRuleException("Período inválido.");
        }
        if (start.plusDays(MAX_QUERY_DAYS).isBefore(end)) {
            throw new BusinessRuleException("Consulte no máximo " + MAX_QUERY_DAYS + " dias por vez.");
        }
        int capacity = capacityRepository.find();
        Map<LocalDate, Integer> bookedByDay = occupancyRepository.findPeriod(start, end);
        return start.datesUntil(end.plusDays(1))
                .map(day -> {
                    int booked = bookedByDay.getOrDefault(day, 0);
                    return new DayAvailability(day, capacity, booked, Math.max(0, capacity - booked));
                })
                .toList();
    }
}
