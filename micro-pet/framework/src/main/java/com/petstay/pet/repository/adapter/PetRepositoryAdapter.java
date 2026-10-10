package com.petstay.pet.repository.adapter;

import com.petstay.pet.domain.models.Pet;
import com.petstay.pet.domain.models.enumerable.Size;
import com.petstay.pet.domain.models.enumerable.Species;
import com.petstay.pet.repository.orm.PetOrmMongo;

public class PetRepositoryAdapter {
    private PetRepositoryAdapter() {
    }

    public static Pet castOrm(PetOrmMongo orm) {
        return new Pet(
                orm.id(),
                orm.ownerId(),
                orm.name(),
                Species.valueOf(orm.species()),
                orm.breed(),
                Size.valueOf(orm.size()),
                orm.vaccines(),
                orm.notes(),
                orm.createdAt());
    }

    public static PetOrmMongo castEntity(Pet entity) {
        return new PetOrmMongo(
                entity.id(),
                entity.ownerId(),
                entity.name(),
                entity.species().name(),
                entity.breed(),
                entity.size().name(),
                entity.vaccines(),
                entity.notes(),
                entity.createdAt());
    }
}
