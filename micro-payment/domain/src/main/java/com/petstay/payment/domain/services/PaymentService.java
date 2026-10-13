package com.petstay.payment.domain.services;

import com.petstay.payment.domain.exceptions.ForbiddenException;
import com.petstay.payment.domain.exceptions.NotFoundException;
import com.petstay.payment.domain.integration.PaymentEventPublisher;
import com.petstay.payment.domain.irepositories.PaymentRepository;
import com.petstay.payment.domain.models.Charge;
import com.petstay.payment.domain.models.Payment;
import com.petstay.payment.domain.models.Requester;
import com.petstay.payment.domain.models.enumerable.PaymentStatus;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public class PaymentService {

    private static final String REJECTION_REASON = "Pagamento recusado pela operadora.";
    private static final String INVALID_AMOUNT_REASON = "Valor da cobrança inválido.";

    private final PaymentRepository paymentRepository;
    private final PaymentEventPublisher eventPublisher;
    private final Clock clock;

    public PaymentService(PaymentRepository paymentRepository, PaymentEventPublisher eventPublisher,
                          Clock clock) {
        this.paymentRepository = paymentRepository;
        this.eventPublisher = eventPublisher;
        this.clock = clock;
    }

    public Payment process(Charge charge) {
        Optional<Payment> existing = paymentRepository.findByBooking(charge.bookingId());
        Payment payment = existing.orElseGet(() -> paymentRepository.save(simulate(charge)));
        publish(payment);
        return payment;
    }

    public Payment findByBooking(String bookingId, Requester requester) {
        Payment payment = paymentRepository.findByBooking(bookingId)
                .orElseThrow(() -> new NotFoundException("Pagamento não encontrado."));
        if (!requester.isAdmin() && !payment.clientId().equals(requester.userId())) {
            throw new NotFoundException("Pagamento não encontrado.");
        }
        return payment;
    }

    public List<Payment> list(Requester requester) {
        if (!requester.isAdmin()) {
            throw new ForbiddenException("Apenas administradores listam pagamentos.");
        }
        return paymentRepository.list();
    }

    private Payment simulate(Charge charge) {
        String reason = null;
        if (charge.amount() == null || charge.amount().compareTo(BigDecimal.ZERO) <= 0) {
            reason = INVALID_AMOUNT_REASON;
        } else if (charge.simulateRejection()) {
            reason = REJECTION_REASON;
        }
        PaymentStatus status = reason == null ? PaymentStatus.APPROVED : PaymentStatus.REJECTED;
        return new Payment(
                UUID.randomUUID().toString(),
                charge.bookingId(),
                charge.clientId(),
                charge.amount(),
                status,
                reason,
                Instant.now(clock));
    }

    private void publish(Payment payment) {
        if (payment.isApproved()) {
            eventPublisher.publishApproved(payment);
        } else {
            eventPublisher.publishRejected(payment);
        }
    }
}
