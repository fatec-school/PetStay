package com.petstay.auth.domain.irepositories;

import com.petstay.auth.domain.models.User;

import java.util.List;
import java.util.Optional;

public interface UserRepository {
    User save(User user);

    Optional<User> findById(String id);

    Optional<User> findByEmail(String email);

    List<User> list();
}
