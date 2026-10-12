package com.petstay.booking.repository.mongo;

import com.petstay.booking.repository.orm.CapacityOrmMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CapacityRepositoryWithMongoDB extends MongoRepository<CapacityOrmMongo, String> {
}
