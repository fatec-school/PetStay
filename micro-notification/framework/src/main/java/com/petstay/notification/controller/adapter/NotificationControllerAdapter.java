package com.petstay.notification.controller.adapter;

import com.petstay.notification.controller.dto.response.NotificationResponse;
import com.petstay.notification.domain.models.Notification;

public class NotificationControllerAdapter {
    private NotificationControllerAdapter() {
    }

    public static NotificationResponse castResponse(Notification notification) {
        return new NotificationResponse(
                notification.id(),
                notification.type(),
                notification.title(),
                notification.message(),
                notification.bookingId(),
                notification.read(),
                notification.createdAt());
    }
}
