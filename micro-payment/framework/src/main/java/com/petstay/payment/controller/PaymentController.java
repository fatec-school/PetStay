package com.petstay.payment.controller;

import com.petstay.payment.controller.adapter.PaymentControllerAdapter;
import com.petstay.payment.controller.adapter.RequesterAdapter;
import com.petstay.payment.controller.dto.response.PaymentResponse;
import com.petstay.payment.domain.services.PaymentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public List<PaymentResponse> list(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role) {
        return paymentService.list(RequesterAdapter.castHeaders(userId, role)).stream()
                .map(PaymentControllerAdapter::castResponse)
                .toList();
    }

    @GetMapping("/booking/{bookingId}")
    public PaymentResponse findByBooking(
            @PathVariable String bookingId,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role) {
        return PaymentControllerAdapter.castResponse(
                paymentService.findByBooking(bookingId, RequesterAdapter.castHeaders(userId, role)));
    }

}
