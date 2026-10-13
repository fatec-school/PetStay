package com.petstay.booking.controller;

import com.petstay.booking.controller.adapter.CatalogControllerAdapter;
import com.petstay.booking.controller.adapter.RequesterAdapter;
import com.petstay.booking.controller.dto.request.CatalogItemRequest;
import com.petstay.booking.controller.dto.response.CatalogItemResponse;
import com.petstay.booking.domain.models.CatalogItem;
import com.petstay.booking.domain.services.CatalogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/services")
public class CatalogController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";
    private static final String USER_NAME = "X-User-Name";

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<CatalogItemResponse> list() {
        return catalogService.listActive().stream()
                .map(CatalogControllerAdapter::castResponse)
                .toList();
    }

    @PostMapping
    public ResponseEntity<CatalogItemResponse> create(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name,
            @Valid @RequestBody CatalogItemRequest request) {
        CatalogItem item = catalogService.create(CatalogControllerAdapter.castRequest(request),
                RequesterAdapter.castHeaders(userId, role, name));
        return ResponseEntity.status(HttpStatus.CREATED).body(CatalogControllerAdapter.castResponse(item));
    }

    @PutMapping("/{id}")
    public CatalogItemResponse update(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestHeader(value = USER_NAME, required = false) String name,
            @Valid @RequestBody CatalogItemRequest request) {
        CatalogItem item = catalogService.update(id, CatalogControllerAdapter.castRequest(request),
                RequesterAdapter.castHeaders(userId, role, name));
        return CatalogControllerAdapter.castResponse(item);
    }

}
