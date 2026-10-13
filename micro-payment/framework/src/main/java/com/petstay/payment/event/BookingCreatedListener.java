package com.petstay.payment.event;

import com.petstay.payment.config.RabbitMqConfig;
import com.petstay.payment.domain.models.Charge;
import com.petstay.payment.domain.services.PaymentService;
import com.petstay.payment.event.dto.BookingCreatedEvent;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

@Component
public class BookingCreatedListener {

    private final PaymentService paymentService;
    private final long delayMs;

    public BookingCreatedListener(PaymentService paymentService,
                                  @Value("${petstay.payment.delay-ms}") long delayMs) {
        this.paymentService = paymentService;
        this.delayMs = delayMs;
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_BOOKING_CREATED)
    public void receiveMessage(@Payload BookingCreatedEvent event) throws InterruptedException {
        Thread.sleep(delayMs);
        paymentService.process(new Charge(
                event.bookingId(),
                event.clientId(),
                event.amount(),
                event.simulateRejection()));
    }
}
