package com.petstay.booking.controller;

import com.petstay.booking.controller.adapter.ReportControllerAdapter;
import com.petstay.booking.controller.dto.response.DayAvailabilityResponse;
import com.petstay.booking.domain.models.DayAvailability;
import com.petstay.booking.domain.services.AvailabilityService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/availability")
public class AvailabilityController {

    private final AvailabilityService availabilityService;
    private final Clock clock;

    public AvailabilityController(AvailabilityService availabilityService, Clock clock) {
        this.availabilityService = availabilityService;
        this.clock = clock;
    }

    @GetMapping
    public List<DayAvailabilityResponse> availability(
            @RequestParam(required = false) YearMonth month,
            @RequestParam(required = false) LocalDate start,
            @RequestParam(required = false) LocalDate end) {
        List<DayAvailability> days;
        if (start != null || end != null) {
            days = availabilityService.period(start, end);
        } else {
            days = availabilityService.month(month == null ? YearMonth.now(clock) : month);
        }
        return days.stream()
                .map(ReportControllerAdapter::castAvailability)
                .toList();
    }

}
