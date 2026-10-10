package com.petstay.pet.domain.services;

import com.petstay.pet.domain.exceptions.BusinessRuleException;
import com.petstay.pet.domain.exceptions.ForbiddenException;
import com.petstay.pet.domain.exceptions.NotFoundException;
import com.petstay.pet.domain.irepositories.PetRepository;
import com.petstay.pet.domain.models.Pet;
import com.petstay.pet.domain.models.PetData;
import com.petstay.pet.domain.models.Requester;
import com.petstay.pet.domain.models.enumerable.Role;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class PetService {

    private final PetRepository petRepository;
    private final Clock clock;

    public PetService(PetRepository petRepository, Clock clock) {
        this.petRepository = petRepository;
        this.clock = clock;
    }

    public Pet create(Requester requester, PetData data) {
        if (requester.role() != Role.CLIENT) {
            throw new ForbiddenException("Apenas clientes cadastram pets.");
        }
        validate(data);
        Pet pet = new Pet(
                UUID.randomUUID().toString(),
                requester.userId(),
                data.name().trim(),
                data.species(),
                data.breed(),
                data.size(),
                data.vaccines(),
                data.notes(),
                Instant.now(clock));
        return petRepository.save(pet);
    }

    public Pet update(String id, Requester requester, PetData data) {
        Pet pet = findOwned(id, requester);
        validate(data);
        return petRepository.save(pet.withData(data));
    }

    public void delete(String id, Requester requester) {
        Pet pet = findOwned(id, requester);
        petRepository.delete(pet.id());
    }

    public Pet find(String id, Requester requester) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Pet não encontrado."));
        if (!requester.isStaff() && !pet.belongsTo(requester.userId())) {
            throw new NotFoundException("Pet não encontrado.");
        }
        return pet;
    }

    public List<Pet> list(Requester requester, String ownerId) {
        if (requester.isStaff() && ownerId != null && !ownerId.isBlank()) {
            return petRepository.listByOwner(ownerId);
        }
        return petRepository.listByOwner(requester.userId());
    }

    private Pet findOwned(String id, Requester requester) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Pet não encontrado."));
        if (!pet.belongsTo(requester.userId())) {
            throw new NotFoundException("Pet não encontrado.");
        }
        return pet;
    }

    private void validate(PetData data) {
        if (data.name() == null || data.name().isBlank()) {
            throw new BusinessRuleException("Informe o nome do pet.");
        }
        if (data.species() == null) {
            throw new BusinessRuleException("Informe a espécie do pet.");
        }
        if (data.size() == null) {
            throw new BusinessRuleException("Informe o porte do pet.");
        }
    }
}
