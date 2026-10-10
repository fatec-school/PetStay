package com.petstay.pet.domain.models;

import com.petstay.pet.domain.models.enumerable.Size;
import com.petstay.pet.domain.models.enumerable.Species;

public record PetData(
        String name,
        Species species,
        String breed,
        Size size,
        String vaccines,
        String notes
) {
}
