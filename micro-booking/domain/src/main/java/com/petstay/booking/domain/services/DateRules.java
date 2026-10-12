package com.petstay.booking.domain.services;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

final class DateRules {
    private static final DateTimeFormatter BR = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private DateRules() {
    }

    static String format(LocalDate date) {
        return date.format(BR);
    }
}
