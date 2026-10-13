package com.petstay.notification.domain.irepositories;

import com.petstay.notification.domain.models.Notification;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository {
    Notification save(Notification notification);

    Optional<Notification> findById(String id);

    List<Notification> listByUser(String userId, boolean unreadOnly);
}
