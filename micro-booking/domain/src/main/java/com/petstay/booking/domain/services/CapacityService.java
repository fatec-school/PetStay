package com.petstay.booking.domain.services;

import com.petstay.booking.domain.exceptions.BusinessRuleException;
import com.petstay.booking.domain.exceptions.ForbiddenException;
import com.petstay.booking.domain.irepositories.CapacityRepository;
import com.petstay.booking.domain.models.Requester;

public class CapacityService {

    private static final int MIN = 1;
    private static final int MAX = 500;

    private final CapacityRepository capacityRepository;

    public CapacityService(CapacityRepository capacityRepository) {
        this.capacityRepository = capacityRepository;
    }

    public int get() {
        return capacityRepository.find();
    }

    public int update(int dailyCapacity, Requester requester) {
        if (!requester.isAdmin()) {
            throw new ForbiddenException("Apenas administradores alteram a capacidade.");
        }
        if (dailyCapacity < MIN || dailyCapacity > MAX) {
            throw new BusinessRuleException("A capacidade deve ficar entre " + MIN + " e " + MAX + " pets.");
        }
        return capacityRepository.save(dailyCapacity);
    }
}
