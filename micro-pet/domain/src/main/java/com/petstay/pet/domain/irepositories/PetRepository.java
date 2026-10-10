package com.petstay.pet.domain.irepositories;

import com.petstay.pet.domain.models.Pet;

import java.util.List;
import java.util.Optional;

public interface PetRepository {
    Pet save(Pet pet);

    Optional<Pet> findById(String id);

    List<Pet> listByOwner(String ownerId);

    void delete(String id);
}
