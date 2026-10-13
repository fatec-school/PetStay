package com.petstay.notification.event;

import com.petstay.notification.config.RabbitMqConfig;
import com.petstay.notification.domain.services.NotificationService;
import com.petstay.notification.event.dto.BookingCancelledEvent;
import com.petstay.notification.event.dto.BookingConfirmedEvent;
import com.petstay.notification.event.dto.PetReadyEvent;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

@Component
public class BookingListener {

    private final NotificationService notificationService;

    public BookingListener(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_BOOKING_CONFIRMED)
    public void bookingConfirmed(@Payload BookingConfirmedEvent event) {
        notificationService.bookingConfirmed(event.bookingId(), event.clientId(), event.petName(),
                event.startDate(), event.endDate());
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_BOOKING_CANCELLED)
    public void bookingCancelled(@Payload BookingCancelledEvent event) {
        notificationService.bookingCancelled(event.bookingId(), event.clientId(), event.petName(),
                event.startDate(), event.endDate(), event.reason());
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_PET_READY)
    public void petReady(@Payload PetReadyEvent event) {
        notificationService.petReady(event.bookingId(), event.clientId(), event.petName());
    }
}
