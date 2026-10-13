package com.petstay.booking.controller.dto.request;

import com.petstay.booking.domain.models.enumerable.ServiceCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CatalogItemRequest(
        @NotBlank @Size(max = 60) String name,
        @Size(max = 300) String description,
        @NotNull ServiceCategory category,
        @NotNull @Positive BigDecimal price,
        Boolean active
) {
}
