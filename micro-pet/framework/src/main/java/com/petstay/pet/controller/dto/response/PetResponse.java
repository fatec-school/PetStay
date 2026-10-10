package com.petstay.pet.controller.dto.response;

import com.petstay.pet.domain.models.enumerable.Size;
import com.petstay.pet.domain.models.enumerable.Species;

import java.time.Instant;

public record PetResponse(
        String id,
        String ownerId,
        String name,
        Species species,
        String breed,
        Size size,
        String vaccines,
        String notes,
        Instant createdAt
) {
}
