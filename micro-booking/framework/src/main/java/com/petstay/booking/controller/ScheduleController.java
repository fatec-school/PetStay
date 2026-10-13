package com.petstay.booking.controller;

import com.petstay.booking.controller.adapter.BookingControllerAdapter;
import com.petstay.booking.controller.adapter.RequesterAdapter;
import com.petstay.booking.controller.dto.response.BookingResponse;
import com.petstay.booking.domain.services.ScheduleService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/schedule")
public class ScheduleController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";
    private static final String USER_NAME = "X-User-Name";

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @GetMapping
    public List<BookingResponse> schedule(
            @RequestParam(required = false) LocalDate date,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        return scheduleService.schedule(date, RequesterAdapter.castHeaders(userId, role, name)).stream()
                .map(BookingControllerAdapter::castResponse)
                .toList();
    }

}
