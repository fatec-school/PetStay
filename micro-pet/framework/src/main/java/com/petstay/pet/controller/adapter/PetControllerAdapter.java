package com.petstay.pet.controller.adapter;

import com.petstay.pet.controller.dto.request.PetRequest;
import com.petstay.pet.controller.dto.response.PetResponse;
import com.petstay.pet.domain.models.Pet;
import com.petstay.pet.domain.models.PetData;

public class PetControllerAdapter {
    private PetControllerAdapter() {
    }

    public static PetData castRequest(PetRequest request) {
        return new PetData(
                request.name(),
                request.species(),
                request.breed(),
                request.size(),
                request.vaccines(),
                request.notes());
    }

    public static PetResponse castResponse(Pet pet) {
        return new PetResponse(
                pet.id(),
                pet.ownerId(),
                pet.name(),
                pet.species(),
                pet.breed(),
                pet.size(),
                pet.vaccines(),
                pet.notes(),
                pet.createdAt());
    }
}
