package com.petstay.auth.repository;

import com.petstay.auth.domain.irepositories.UserRepository;
import com.petstay.auth.domain.models.User;
import com.petstay.auth.repository.adapter.UserRepositoryAdapter;
import com.petstay.auth.repository.mongo.UserRepositoryWithMongoDB;
import com.petstay.auth.repository.orm.UserOrmMongo;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class UserRepositoryImpl implements UserRepository {

    private final UserRepositoryWithMongoDB repository;

    public UserRepositoryImpl(UserRepositoryWithMongoDB repository) {
        this.repository = repository;
    }

    @Override
    public User save(User user) {
        UserOrmMongo orm = UserRepositoryAdapter.castEntity(user);
        UserOrmMongo ormSave = repository.save(orm);
        return UserRepositoryAdapter.castOrm(ormSave);
    }

    @Override
    public Optional<User> findById(String id) {
        return repository.findById(id).map(UserRepositoryAdapter::castOrm);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return repository.findByEmail(email).map(UserRepositoryAdapter::castOrm);
    }

    @Override
    public List<User> list() {
        return repository.findAllByOrderByNameAsc().stream()
                .map(UserRepositoryAdapter::castOrm)
                .toList();
    }
}
