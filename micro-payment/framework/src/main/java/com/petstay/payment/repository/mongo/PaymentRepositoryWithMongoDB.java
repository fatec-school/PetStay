package com.petstay.payment.repository.mongo;

import com.petstay.payment.repository.orm.PaymentOrmMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepositoryWithMongoDB extends MongoRepository<PaymentOrmMongo, String> {
    Optional<PaymentOrmMongo> findByBookingId(String bookingId);

    List<PaymentOrmMongo> findAllByOrderByProcessedAtDesc();
}
