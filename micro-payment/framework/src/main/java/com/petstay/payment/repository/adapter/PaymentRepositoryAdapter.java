package com.petstay.payment.repository.adapter;

import com.petstay.payment.domain.models.Payment;
import com.petstay.payment.domain.models.enumerable.PaymentStatus;
import com.petstay.payment.repository.orm.PaymentOrmMongo;

public class PaymentRepositoryAdapter {
    private PaymentRepositoryAdapter() {
    }

    public static Payment castOrm(PaymentOrmMongo orm) {
        return new Payment(
                orm.id(),
                orm.bookingId(),
                orm.clientId(),
                orm.amount(),
                PaymentStatus.valueOf(orm.status()),
                orm.reason(),
                orm.processedAt());
    }

    public static PaymentOrmMongo castEntity(Payment entity) {
        return new PaymentOrmMongo(
                entity.id(),
                entity.bookingId(),
                entity.clientId(),
                entity.amount(),
                entity.status().name(),
                entity.reason(),
                entity.processedAt());
    }
}
