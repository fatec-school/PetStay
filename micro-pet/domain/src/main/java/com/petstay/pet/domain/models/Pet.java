package com.petstay.pet.domain.models;

import com.petstay.pet.domain.models.enumerable.Size;
import com.petstay.pet.domain.models.enumerable.Species;

import java.time.Instant;

public record Pet(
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
    public Pet withData(PetData data) {
        return new Pet(id, ownerId, data.name(), data.species(), data.breed(), data.size(),
                data.vaccines(), data.notes(), createdAt);
    }

    public boolean belongsTo(String userId) {
        return ownerId.equals(userId);
    }
}
