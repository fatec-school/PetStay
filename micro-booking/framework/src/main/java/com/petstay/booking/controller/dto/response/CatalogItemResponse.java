package com.petstay.booking.controller.dto.response;

import com.petstay.booking.domain.models.enumerable.ServiceCategory;

import java.math.BigDecimal;

public record CatalogItemResponse(
        String id,
        String name,
        String description,
        ServiceCategory category,
        BigDecimal price,
        boolean active
) {
}
