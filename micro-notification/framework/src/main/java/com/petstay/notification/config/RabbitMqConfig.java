package com.petstay.notification.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqConfig {

    public static final String EXCHANGE = "petstay.events";
    public static final String QUEUE_BOOKING_CONFIRMED = "notification.booking-confirmed";
    public static final String QUEUE_BOOKING_CANCELLED = "notification.booking-cancelled";
    public static final String QUEUE_PET_READY = "notification.pet-ready";

    @Bean
    public MessageConverter messageConverter() {
        return new JacksonJsonMessageConverter();
    }

    @Bean
    public TopicExchange petstayExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public Queue bookingConfirmedQueue() {
        return QueueBuilder.durable(QUEUE_BOOKING_CONFIRMED).build();
    }

    @Bean
    public Queue bookingCancelledQueue() {
        return QueueBuilder.durable(QUEUE_BOOKING_CANCELLED).build();
    }

    @Bean
    public Queue petReadyQueue() {
        return QueueBuilder.durable(QUEUE_PET_READY).build();
    }

    @Bean
    public Binding bookingConfirmedBinding(Queue bookingConfirmedQueue, TopicExchange petstayExchange) {
        return BindingBuilder.bind(bookingConfirmedQueue).to(petstayExchange).with("booking.confirmed");
    }

    @Bean
    public Binding bookingCancelledBinding(Queue bookingCancelledQueue, TopicExchange petstayExchange) {
        return BindingBuilder.bind(bookingCancelledQueue).to(petstayExchange).with("booking.cancelled");
    }

    @Bean
    public Binding petReadyBinding(Queue petReadyQueue, TopicExchange petstayExchange) {
        return BindingBuilder.bind(petReadyQueue).to(petstayExchange).with("booking.pet-ready");
    }
}
