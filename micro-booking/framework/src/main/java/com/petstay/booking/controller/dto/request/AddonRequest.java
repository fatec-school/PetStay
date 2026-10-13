package com.petstay.booking.controller.dto.request;

import jakarta.validation.constraints.NotNull;

public record AddonRequest(
        @NotNull Boolean done
) {
}
