package com.petstay.booking.event;

import com.petstay.booking.config.RabbitMqConfig;
import com.petstay.booking.domain.integration.BookingEventPublisher;
import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.event.dto.BookingCancelledEvent;
import com.petstay.booking.event.dto.BookingConfirmedEvent;
import com.petstay.booking.event.dto.BookingCreatedEvent;
import com.petstay.booking.event.dto.PetReadyEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class BookingEvent implements BookingEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    public BookingEvent(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @Override
    public void publishCreated(Booking booking, boolean simulateRejection) {
        send("booking.created", new BookingCreatedEvent(
                booking.id(), booking.clientId(), booking.totalPrice(), simulateRejection));
    }

    @Override
    public void publishConfirmed(Booking booking) {
        send("booking.confirmed", new BookingConfirmedEvent(
                booking.id(), booking.clientId(), booking.petName(), booking.startDate(), booking.endDate()));
    }

    @Override
    public void publishCancelled(Booking booking) {
        send("booking.cancelled", new BookingCancelledEvent(
                booking.id(), booking.clientId(), booking.petName(), booking.startDate(), booking.endDate(),
                booking.cancellationReason().name()));
    }

    @Override
    public void publishPetReady(Booking booking) {
        send("booking.pet-ready", new PetReadyEvent(booking.id(), booking.clientId(), booking.petName()));
    }

    private void send(String routingKey, Object message) {
        rabbitTemplate.convertAndSend(RabbitMqConfig.EXCHANGE, routingKey, message);
    }
}
