package com.petstay.notification.repository.adapter;

import com.petstay.notification.domain.models.Notification;
import com.petstay.notification.domain.models.enumerable.NotificationType;
import com.petstay.notification.repository.orm.NotificationOrmMongo;

public class NotificationRepositoryAdapter {
    private NotificationRepositoryAdapter() {
    }

    public static Notification castOrm(NotificationOrmMongo orm) {
        return new Notification(
                orm.id(),
                orm.userId(),
                NotificationType.valueOf(orm.type()),
                orm.title(),
                orm.message(),
                orm.bookingId(),
                orm.read(),
                orm.createdAt());
    }

    public static NotificationOrmMongo castEntity(Notification entity) {
        return new NotificationOrmMongo(
                entity.id(),
                entity.userId(),
                entity.type().name(),
                entity.title(),
                entity.message(),
                entity.bookingId(),
                entity.read(),
                entity.createdAt());
    }
}
