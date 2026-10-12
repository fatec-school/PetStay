package com.petstay.booking.domain.models;

import com.petstay.booking.domain.models.enumerable.ServiceCategory;

import java.math.BigDecimal;

public record CatalogItemData(
        String name,
        String description,
        ServiceCategory category,
        BigDecimal price,
        boolean active
) {
}
