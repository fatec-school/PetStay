package com.petstay.notification.repository.mongo;

import com.petstay.notification.repository.orm.NotificationOrmMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepositoryWithMongoDB extends MongoRepository<NotificationOrmMongo, String> {
    List<NotificationOrmMongo> findByUserIdOrderByCreatedAtDesc(String userId);

    List<NotificationOrmMongo> findByUserIdAndReadFalseOrderByCreatedAtDesc(String userId);
}
