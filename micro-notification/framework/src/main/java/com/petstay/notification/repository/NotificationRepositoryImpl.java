package com.petstay.notification.repository;

import com.petstay.notification.domain.irepositories.NotificationRepository;
import com.petstay.notification.domain.models.Notification;
import com.petstay.notification.repository.adapter.NotificationRepositoryAdapter;
import com.petstay.notification.repository.mongo.NotificationRepositoryWithMongoDB;
import com.petstay.notification.repository.orm.NotificationOrmMongo;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class NotificationRepositoryImpl implements NotificationRepository {

    private final NotificationRepositoryWithMongoDB repository;

    public NotificationRepositoryImpl(NotificationRepositoryWithMongoDB repository) {
        this.repository = repository;
    }

    @Override
    public Notification save(Notification notification) {
        NotificationOrmMongo orm = NotificationRepositoryAdapter.castEntity(notification);
        NotificationOrmMongo ormSave = repository.save(orm);
        return NotificationRepositoryAdapter.castOrm(ormSave);
    }

    @Override
    public Optional<Notification> findById(String id) {
        return repository.findById(id).map(NotificationRepositoryAdapter::castOrm);
    }

    @Override
    public List<Notification> listByUser(String userId, boolean unreadOnly) {
        List<NotificationOrmMongo> list = unreadOnly
                ? repository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId)
                : repository.findByUserIdOrderByCreatedAtDesc(userId);
        return list.stream()
                .map(NotificationRepositoryAdapter::castOrm)
                .toList();
    }
}
