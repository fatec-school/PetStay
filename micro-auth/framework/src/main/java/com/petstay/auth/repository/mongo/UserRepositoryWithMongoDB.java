package com.petstay.auth.repository.mongo;

import com.petstay.auth.repository.orm.UserOrmMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepositoryWithMongoDB extends MongoRepository<UserOrmMongo, String> {
    Optional<UserOrmMongo> findByEmail(String email);

    List<UserOrmMongo> findAllByOrderByNameAsc();
}
