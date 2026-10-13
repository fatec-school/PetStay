package com.petstay.booking.integration;

import com.petstay.booking.domain.integration.PetIntegration;
import com.petstay.booking.domain.models.PetSummary;
import com.petstay.booking.domain.models.Requester;
import com.petstay.booking.integration.dto.PetResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.Optional;

@Component
public class PetIntegrationImpl implements PetIntegration {

    private final RestClient petRestClient;

    public PetIntegrationImpl(RestClient petRestClient) {
        this.petRestClient = petRestClient;
    }

    @Override
    public Optional<PetSummary> findById(String petId, Requester requester) {
        try {
            PetResponse pet = petRestClient.get()
                    .uri("/pets/{id}", petId)
                    .header("X-User-Id", requester.userId())
                    .header("X-User-Role", requester.role().name())
                    .retrieve()
                    .body(PetResponse.class);
            return Optional.ofNullable(pet).map(p -> new PetSummary(p.id(), p.ownerId(), p.name()));
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                return Optional.empty();
            }
            throw e;
        }
    }
}
