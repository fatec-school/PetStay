package com.petstay.booking.repository;

import com.petstay.booking.domain.irepositories.BookingRepository;
import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.enumerable.BookingStatus;
import com.petstay.booking.repository.adapter.BookingRepositoryAdapter;
import com.petstay.booking.repository.mongo.BookingRepositoryWithMongoDB;
import com.petstay.booking.repository.orm.BookingOrmMongo;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public class BookingRepositoryImpl implements BookingRepository {

    private final BookingRepositoryWithMongoDB repository;

    public BookingRepositoryImpl(BookingRepositoryWithMongoDB repository) {
        this.repository = repository;
    }

    @Override
    public Booking save(Booking booking) {
        BookingOrmMongo orm = BookingRepositoryAdapter.castEntity(booking);
        BookingOrmMongo ormSave = repository.save(orm);
        return BookingRepositoryAdapter.castOrm(ormSave);
    }

    @Override
    public Optional<Booking> findById(String id) {
        return repository.findById(id).map(BookingRepositoryAdapter::castOrm);
    }

    @Override
    public List<Booking> listByClient(String clientId) {
        return repository.findByClientIdOrderByCreatedAtDesc(clientId).stream()
                .map(BookingRepositoryAdapter::castOrm)
                .toList();
    }

    @Override
    public List<Booking> listConfirmedOnDate(LocalDate date) {
        return repository.findConfirmedOnDate(date).stream()
                .map(BookingRepositoryAdapter::castOrm)
                .toList();
    }

    @Override
    public List<Booking> listConfirmedStartingBetween(LocalDate start, LocalDate end) {
        return repository.findConfirmedStartingBetween(start, end).stream()
                .map(BookingRepositoryAdapter::castOrm)
                .toList();
    }

    @Override
    public boolean existsActiveForPetInPeriod(String petId, LocalDate start, LocalDate end) {
        return repository.existsActiveForPetInPeriod(petId, start, end);
    }

    @Override
    public long countByStatus(BookingStatus status) {
        return repository.countByStatus(status.name());
    }
}
