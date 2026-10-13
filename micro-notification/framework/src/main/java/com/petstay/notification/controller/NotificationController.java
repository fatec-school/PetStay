package com.petstay.notification.controller;

import com.petstay.notification.controller.adapter.NotificationControllerAdapter;
import com.petstay.notification.controller.adapter.RequesterAdapter;
import com.petstay.notification.controller.dto.response.NotificationResponse;
import com.petstay.notification.domain.services.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationResponse> list(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestParam(defaultValue = "false") boolean unread) {
        return notificationService.list(RequesterAdapter.castHeaders(userId, role), unread).stream()
                .map(NotificationControllerAdapter::castResponse)
                .toList();
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role) {
        notificationService.markAsRead(id, RequesterAdapter.castHeaders(userId, role));
        return ResponseEntity.noContent().build();
    }

}
