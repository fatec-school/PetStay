package com.petstay.booking.domain.irepositories;

public interface CapacityRepository {
    int find();

    int save(int dailyCapacity);
}
