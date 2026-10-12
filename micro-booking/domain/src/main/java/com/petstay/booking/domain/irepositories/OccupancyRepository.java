package com.petstay.booking.domain.irepositories;

import java.time.LocalDate;
import java.util.Map;

public interface OccupancyRepository {

    boolean occupy(LocalDate day, int capacity);

    void release(LocalDate day);

    Map<LocalDate, Integer> findPeriod(LocalDate start, LocalDate end);
}
