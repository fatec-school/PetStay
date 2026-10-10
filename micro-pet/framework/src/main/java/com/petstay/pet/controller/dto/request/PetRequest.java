package com.petstay.pet.controller.dto.request;

import com.petstay.pet.domain.models.enumerable.Size;
import com.petstay.pet.domain.models.enumerable.Species;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PetRequest(
        @NotBlank @jakarta.validation.constraints.Size(max = 60) String name,
        @NotNull Species species,
        @jakarta.validation.constraints.Size(max = 60) String breed,
        @NotNull Size size,
        @jakarta.validation.constraints.Size(max = 120) String vaccines,
        @jakarta.validation.constraints.Size(max = 500) String notes
) {
}
