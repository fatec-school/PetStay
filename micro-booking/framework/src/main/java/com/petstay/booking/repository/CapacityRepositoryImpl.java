package com.petstay.booking.repository;

import com.petstay.booking.domain.irepositories.CapacityRepository;
import com.petstay.booking.repository.mongo.CapacityRepositoryWithMongoDB;
import com.petstay.booking.repository.orm.CapacityOrmMongo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

@Repository
public class CapacityRepositoryImpl implements CapacityRepository {

    private static final String ID = "default";

    private final CapacityRepositoryWithMongoDB repository;
    private final int defaultCapacity;

    public CapacityRepositoryImpl(
            CapacityRepositoryWithMongoDB repository,
            @Value("${petstay.default-capacity}") int defaultCapacity) {
        this.repository = repository;
        this.defaultCapacity = defaultCapacity;
    }

    @Override
    public int find() {
        return repository.findById(ID)
                .map(CapacityOrmMongo::dailyCapacity)
                .orElse(defaultCapacity);
    }

    @Override
    public int save(int dailyCapacity) {
        return repository.save(new CapacityOrmMongo(ID, dailyCapacity)).dailyCapacity();
    }
}
