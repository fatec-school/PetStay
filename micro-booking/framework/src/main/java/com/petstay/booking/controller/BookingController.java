package com.petstay.booking.controller;

import com.petstay.booking.controller.adapter.BookingControllerAdapter;
import com.petstay.booking.controller.adapter.RequesterAdapter;
import com.petstay.booking.controller.dto.request.AddonRequest;
import com.petstay.booking.controller.dto.request.BookingRequest;
import com.petstay.booking.controller.dto.request.NoteRequest;
import com.petstay.booking.controller.dto.response.BookingResponse;
import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.Requester;
import com.petstay.booking.domain.services.BookingService;
import com.petstay.booking.domain.services.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";
    private static final String USER_NAME = "X-User-Name";

    private final BookingService bookingService;
    private final ScheduleService scheduleService;

    public BookingController(BookingService bookingService, ScheduleService scheduleService) {
        this.bookingService = bookingService;
        this.scheduleService = scheduleService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name,
            @Valid @RequestBody BookingRequest request) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        Booking booking = bookingService.create(BookingControllerAdapter.castRequest(request), requester);
        return ResponseEntity.accepted().body(BookingControllerAdapter.castResponse(booking));
    }

    @GetMapping("/mine")
    public List<BookingResponse> mine(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        return bookingService.listByClient(requester).stream()
                .map(BookingControllerAdapter::castResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public BookingResponse find(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        return BookingControllerAdapter.castResponse(bookingService.find(id, requester));
    }

    @PostMapping("/{id}/cancel")
    public BookingResponse cancel(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        return BookingControllerAdapter.castResponse(bookingService.cancel(id, requester));
    }

    @PostMapping("/{id}/check-in")
    public BookingResponse checkIn(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        return BookingControllerAdapter.castResponse(scheduleService.checkIn(id, requester));
    }

    @PostMapping("/{id}/check-out")
    public BookingResponse checkOut(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        return BookingControllerAdapter.castResponse(scheduleService.checkOut(id, requester));
    }

    @PutMapping("/{id}/addons/{serviceId}")
    public BookingResponse markAddon(
            @PathVariable String id,
            @PathVariable String serviceId,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name,
            @Valid @RequestBody AddonRequest request) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        Booking booking = scheduleService.markAddon(id, serviceId, request.done(), requester);
        return BookingControllerAdapter.castResponse(booking);
    }

    @PostMapping("/{id}/notes")
    public BookingResponse addNote(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name,
            @Valid @RequestBody NoteRequest request) {
        Requester requester = RequesterAdapter.castHeaders(userId, role, name);
        return BookingControllerAdapter.castResponse(scheduleService.addNote(id, request.text(), requester));
    }

}
