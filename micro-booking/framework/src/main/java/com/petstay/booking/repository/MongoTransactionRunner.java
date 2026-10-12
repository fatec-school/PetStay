package com.petstay.booking.repository;

import com.petstay.booking.domain.irepositories.TransactionRunner;
import com.mongodb.MongoException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Supplier;

@Component
public class MongoTransactionRunner implements TransactionRunner {

    private static final int MAX_ATTEMPTS = 10;
    private static final int WRITE_CONFLICT_CODE = 112;
    private static final int DUPLICATE_KEY_CODE = 11000;

    private final TransactionTemplate transactionTemplate;

    public MongoTransactionRunner(TransactionTemplate transactionTemplate) {
        this.transactionTemplate = transactionTemplate;
    }

    @Override
    public <T> T execute(Supplier<T> operation) {
        for (int attempt = 1; ; attempt++) {
            try {
                return transactionTemplate.execute(status -> operation.get());
            } catch (RuntimeException e) {
                if (attempt >= MAX_ATTEMPTS || !isTransientConflict(e)) {
                    throw e;
                }
                backOff(attempt);
            }
        }
    }

    private static boolean isTransientConflict(Throwable error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof MongoException mongo
                    && (mongo.hasErrorLabel(MongoException.TRANSIENT_TRANSACTION_ERROR_LABEL)
                    || mongo.getCode() == WRITE_CONFLICT_CODE
                    || mongo.getCode() == DUPLICATE_KEY_CODE)) {
                return true;
            }
        }
        return false;
    }

    private static void backOff(int attempt) {
        try {
            Thread.sleep(ThreadLocalRandom.current().nextLong(5, 20L * attempt));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Transação interrompida", e);
        }
    }
}
