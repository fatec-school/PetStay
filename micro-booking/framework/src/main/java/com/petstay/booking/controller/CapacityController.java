package com.petstay.booking.controller;

import com.petstay.booking.controller.adapter.RequesterAdapter;
import com.petstay.booking.controller.dto.request.CapacityRequest;
import com.petstay.booking.controller.dto.response.CapacityResponse;
import com.petstay.booking.domain.services.CapacityService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/capacity")
public class CapacityController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";
    private static final String USER_NAME = "X-User-Name";

    private final CapacityService capacityService;

    public CapacityController(CapacityService capacityService) {
        this.capacityService = capacityService;
    }

    @GetMapping
    public CapacityResponse get() {
        return new CapacityResponse(capacityService.get());
    }

    @PutMapping
    public CapacityResponse update(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name,
            @Valid @RequestBody CapacityRequest request) {
        int capacity = capacityService.update(request.dailyCapacity(),
                RequesterAdapter.castHeaders(userId, role, name));
        return new CapacityResponse(capacity);
    }

}
