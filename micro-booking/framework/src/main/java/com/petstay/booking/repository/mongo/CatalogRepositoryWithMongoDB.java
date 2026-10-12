package com.petstay.booking.repository.mongo;

import com.petstay.booking.repository.orm.CatalogItemOrmMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CatalogRepositoryWithMongoDB extends MongoRepository<CatalogItemOrmMongo, String> {
    List<CatalogItemOrmMongo> findByActiveTrue();
}
