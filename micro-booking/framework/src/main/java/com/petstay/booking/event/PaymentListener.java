package com.petstay.booking.event;

import com.petstay.booking.config.RabbitMqConfig;
import com.petstay.booking.domain.services.BookingService;
import com.petstay.booking.event.dto.PaymentApprovedEvent;
import com.petstay.booking.event.dto.PaymentRejectedEvent;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

@Component
public class PaymentListener {

    private final BookingService bookingService;

    public PaymentListener(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_PAYMENT_APPROVED)
    public void paymentApproved(@Payload PaymentApprovedEvent event) {
        bookingService.confirmPayment(event.bookingId());
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_PAYMENT_REJECTED)
    public void paymentRejected(@Payload PaymentRejectedEvent event) {
        bookingService.rejectPayment(event.bookingId());
    }
}
