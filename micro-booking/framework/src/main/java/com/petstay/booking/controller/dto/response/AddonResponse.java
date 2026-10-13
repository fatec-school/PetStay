package com.petstay.booking.controller.dto.response;

import java.math.BigDecimal;

public record AddonResponse(
        String serviceId,
        String name,
        BigDecimal price,
        boolean done
) {
}
