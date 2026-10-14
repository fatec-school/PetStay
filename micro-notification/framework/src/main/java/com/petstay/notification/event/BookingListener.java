package com.petstay.notification.event;

import com.petstay.notification.config.RabbitMqConfig;
import com.petstay.notification.domain.services.NotificationService;
import com.petstay.notification.event.dto.BookingCancelledEvent;
import com.petstay.notification.event.dto.BookingConfirmedEvent;
import com.petstay.notification.event.dto.PetReadyEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

@Component
public class BookingListener {

    private static final Logger log = LoggerFactory.getLogger(BookingListener.class);

    private final NotificationService notificationService;

    public BookingListener(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_BOOKING_CONFIRMED)
    public void bookingConfirmed(@Payload BookingConfirmedEvent event) {
        notificationService.bookingConfirmed(event.bookingId(), event.clientId(), event.petName(),
                event.startDate(), event.endDate());
        log.info("Notificação BOOKING_CONFIRMED criada: reserva {}, cliente {}, pet {}",
                event.bookingId(), event.clientId(), event.petName());
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_BOOKING_CANCELLED)
    public void bookingCancelled(@Payload BookingCancelledEvent event) {
        notificationService.bookingCancelled(event.bookingId(), event.clientId(), event.petName(),
                event.startDate(), event.endDate(), event.reason());
        log.info("Notificação BOOKING_CANCELLED criada: reserva {}, cliente {}, pet {}, motivo {}",
                event.bookingId(), event.clientId(), event.petName(), event.reason());
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_PET_READY)
    public void petReady(@Payload PetReadyEvent event) {
        notificationService.petReady(event.bookingId(), event.clientId(), event.petName());
        log.info("Notificação PET_READY criada: reserva {}, cliente {}, pet {}",
                event.bookingId(), event.clientId(), event.petName());
    }
}
