package com.petstay.booking.controller;

import com.petstay.booking.controller.adapter.ReportControllerAdapter;
import com.petstay.booking.controller.adapter.RequesterAdapter;
import com.petstay.booking.controller.dto.response.DayAvailabilityResponse;
import com.petstay.booking.controller.dto.response.SummaryResponse;
import com.petstay.booking.domain.services.ReportService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/reports")
public class ReportController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";
    private static final String USER_NAME = "X-User-Name";

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/summary")
    public SummaryResponse summary(
            @RequestParam(required = false) LocalDate date,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        return ReportControllerAdapter.castSummary(
                reportService.summary(date, RequesterAdapter.castHeaders(userId, role, name)));
    }

    @GetMapping("/occupancy")
    public List<DayAvailabilityResponse> occupancy(
            @RequestParam LocalDate start,
            @RequestParam LocalDate end,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        return reportService.occupancy(start, end, RequesterAdapter.castHeaders(userId, role, name))
                .stream()
                .map(ReportControllerAdapter::castAvailability)
                .toList();
    }

}
