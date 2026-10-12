package com.petstay.booking.repository.mongo;

import com.petstay.booking.repository.orm.BookingOrmMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepositoryWithMongoDB extends MongoRepository<BookingOrmMongo, String> {

    List<BookingOrmMongo> findByClientIdOrderByCreatedAtDesc(String clientId);

    @Query("{ 'status': 'CONFIRMED', 'startDate': { $lte: ?0 }, 'endDate': { $gte: ?0 } }")
    List<BookingOrmMongo> findConfirmedOnDate(LocalDate date);

    @Query("{ 'status': 'CONFIRMED', 'startDate': { $gte: ?0, $lte: ?1 } }")
    List<BookingOrmMongo> findConfirmedStartingBetween(LocalDate start, LocalDate end);

    @Query(value = "{ 'petId': ?0, 'status': { $in: ['PENDING', 'CONFIRMED'] },"
            + " 'startDate': { $lte: ?2 }, 'endDate': { $gte: ?1 } }", exists = true)
    boolean existsActiveForPetInPeriod(String petId, LocalDate start, LocalDate end);

    long countByStatus(String status);
}
