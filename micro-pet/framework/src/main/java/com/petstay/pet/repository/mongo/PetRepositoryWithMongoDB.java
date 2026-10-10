package com.petstay.pet.repository.mongo;

import com.petstay.pet.repository.orm.PetOrmMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PetRepositoryWithMongoDB extends MongoRepository<PetOrmMongo, String> {
    List<PetOrmMongo> findByOwnerIdOrderByNameAsc(String ownerId);
}
