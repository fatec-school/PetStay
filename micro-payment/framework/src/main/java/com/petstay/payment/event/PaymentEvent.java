package com.petstay.payment.event;

import com.petstay.payment.config.RabbitMqConfig;
import com.petstay.payment.domain.integration.PaymentEventPublisher;
import com.petstay.payment.domain.models.Payment;
import com.petstay.payment.event.dto.PaymentApprovedEvent;
import com.petstay.payment.event.dto.PaymentRejectedEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class PaymentEvent implements PaymentEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    public PaymentEvent(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @Override
    public void publishApproved(Payment payment) {
        PaymentApprovedEvent event = new PaymentApprovedEvent(
                payment.bookingId(), payment.id(), payment.amount());
        rabbitTemplate.convertAndSend(RabbitMqConfig.EXCHANGE, RabbitMqConfig.ROUTING_PAYMENT_APPROVED, event);
    }

    @Override
    public void publishRejected(Payment payment) {
        PaymentRejectedEvent event = new PaymentRejectedEvent(
                payment.bookingId(), payment.id(), payment.reason());
        rabbitTemplate.convertAndSend(RabbitMqConfig.EXCHANGE, RabbitMqConfig.ROUTING_PAYMENT_REJECTED, event);
    }
}
