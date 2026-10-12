package com.petstay.booking.domain.integration;

import com.petstay.booking.domain.models.PetSummary;
import com.petstay.booking.domain.models.Requester;

import java.util.Optional;

public interface PetIntegration {
    Optional<PetSummary> findById(String petId, Requester requester);
}
