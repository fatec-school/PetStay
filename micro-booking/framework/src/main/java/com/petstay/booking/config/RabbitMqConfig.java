package com.petstay.booking.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqConfig {

    public static final String EXCHANGE = "petstay.events";
    public static final String QUEUE_PAYMENT_APPROVED = "booking.payment-approved";
    public static final String QUEUE_PAYMENT_REJECTED = "booking.payment-rejected";

    @Bean
    public MessageConverter messageConverter() {
        return new JacksonJsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(
            ConnectionFactory connectionFactory,
            MessageConverter messageConverter) {

        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(messageConverter);

        return rabbitTemplate;
    }

    @Bean
    public TopicExchange petstayExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public Queue paymentApprovedQueue() {
        return QueueBuilder.durable(QUEUE_PAYMENT_APPROVED).build();
    }

    @Bean
    public Queue paymentRejectedQueue() {
        return QueueBuilder.durable(QUEUE_PAYMENT_REJECTED).build();
    }

    @Bean
    public Binding paymentApprovedBinding(Queue paymentApprovedQueue, TopicExchange petstayExchange) {
        return BindingBuilder.bind(paymentApprovedQueue).to(petstayExchange).with("payment.approved");
    }

    @Bean
    public Binding paymentRejectedBinding(Queue paymentRejectedQueue, TopicExchange petstayExchange) {
        return BindingBuilder.bind(paymentRejectedQueue).to(petstayExchange).with("payment.rejected");
    }

}
