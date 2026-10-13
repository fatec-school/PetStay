package com.petstay.payment.repository;

import com.petstay.payment.domain.irepositories.PaymentRepository;
import com.petstay.payment.domain.models.Payment;
import com.petstay.payment.repository.adapter.PaymentRepositoryAdapter;
import com.petstay.payment.repository.mongo.PaymentRepositoryWithMongoDB;
import com.petstay.payment.repository.orm.PaymentOrmMongo;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class PaymentRepositoryImpl implements PaymentRepository {

    private final PaymentRepositoryWithMongoDB repository;

    public PaymentRepositoryImpl(PaymentRepositoryWithMongoDB repository) {
        this.repository = repository;
    }

    @Override
    public Payment save(Payment payment) {
        PaymentOrmMongo orm = PaymentRepositoryAdapter.castEntity(payment);
        PaymentOrmMongo ormSave = repository.save(orm);
        return PaymentRepositoryAdapter.castOrm(ormSave);
    }

    @Override
    public Optional<Payment> findByBooking(String bookingId) {
        return repository.findByBookingId(bookingId).map(PaymentRepositoryAdapter::castOrm);
    }

    @Override
    public List<Payment> list() {
        return repository.findAllByOrderByProcessedAtDesc().stream()
                .map(PaymentRepositoryAdapter::castOrm)
                .toList();
    }
}
