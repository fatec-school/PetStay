package com.petstay.payment.domain.integration;

import com.petstay.payment.domain.models.Payment;

public interface PaymentEventPublisher {
    void publishApproved(Payment payment);

    void publishRejected(Payment payment);
}
