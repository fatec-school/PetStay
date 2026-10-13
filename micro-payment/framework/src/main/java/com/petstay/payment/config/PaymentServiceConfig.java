package com.petstay.payment.config;

import com.petstay.payment.domain.integration.PaymentEventPublisher;
import com.petstay.payment.domain.irepositories.PaymentRepository;
import com.petstay.payment.domain.services.PaymentService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class PaymentServiceConfig {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }

    @Bean
    public PaymentService paymentService(PaymentRepository paymentRepository,
                                         PaymentEventPublisher eventPublisher, Clock clock) {
        return new PaymentService(paymentRepository, eventPublisher, clock);
    }

}
