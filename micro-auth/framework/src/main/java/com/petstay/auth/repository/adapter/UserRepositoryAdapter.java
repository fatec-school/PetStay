package com.petstay.auth.repository.adapter;

import com.petstay.auth.domain.models.User;
import com.petstay.auth.domain.models.enumerable.Role;
import com.petstay.auth.repository.orm.UserOrmMongo;

public class UserRepositoryAdapter {
    private UserRepositoryAdapter() {
    }

    public static User castOrm(UserOrmMongo orm) {
        return new User(
                orm.id(),
                orm.name(),
                orm.email(),
                orm.passwordHash(),
                Role.valueOf(orm.role()),
                orm.createdAt());
    }

    public static UserOrmMongo castEntity(User entity) {
        return new UserOrmMongo(
                entity.id(),
                entity.name(),
                entity.email(),
                entity.passwordHash(),
                entity.role().name(),
                entity.createdAt());
    }
}
