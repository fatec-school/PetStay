package com.petstay.payment.domain.irepositories;

import com.petstay.payment.domain.models.Payment;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository {
    Payment save(Payment payment);

    Optional<Payment> findByBooking(String bookingId);

    List<Payment> list();
}
