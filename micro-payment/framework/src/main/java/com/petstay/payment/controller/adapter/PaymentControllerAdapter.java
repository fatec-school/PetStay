package com.petstay.payment.controller.adapter;

import com.petstay.payment.controller.dto.response.PaymentResponse;
import com.petstay.payment.domain.models.Payment;

public class PaymentControllerAdapter {
    private PaymentControllerAdapter() {
    }

    public static PaymentResponse castResponse(Payment payment) {
        return new PaymentResponse(
                payment.id(),
                payment.bookingId(),
                payment.clientId(),
                payment.amount(),
                payment.status(),
                payment.reason(),
                payment.processedAt());
    }
}
