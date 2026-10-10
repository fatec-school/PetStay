package com.petstay.pet.repository;

import com.petstay.pet.domain.irepositories.PetRepository;
import com.petstay.pet.domain.models.Pet;
import com.petstay.pet.repository.adapter.PetRepositoryAdapter;
import com.petstay.pet.repository.mongo.PetRepositoryWithMongoDB;
import com.petstay.pet.repository.orm.PetOrmMongo;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class PetRepositoryImpl implements PetRepository {

    private final PetRepositoryWithMongoDB repository;

    public PetRepositoryImpl(PetRepositoryWithMongoDB repository) {
        this.repository = repository;
    }

    @Override
    public Pet save(Pet pet) {
        PetOrmMongo orm = PetRepositoryAdapter.castEntity(pet);
        PetOrmMongo ormSave = repository.save(orm);
        return PetRepositoryAdapter.castOrm(ormSave);
    }

    @Override
    public Optional<Pet> findById(String id) {
        return repository.findById(id).map(PetRepositoryAdapter::castOrm);
    }

    @Override
    public List<Pet> listByOwner(String ownerId) {
        return repository.findByOwnerIdOrderByNameAsc(ownerId).stream()
                .map(PetRepositoryAdapter::castOrm)
                .toList();
    }

    @Override
    public void delete(String id) {
        repository.deleteById(id);
    }
}
