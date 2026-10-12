package com.petstay.booking.domain.irepositories;

import java.util.function.Supplier;

public interface TransactionRunner {
    <T> T execute(Supplier<T> operation);
}
