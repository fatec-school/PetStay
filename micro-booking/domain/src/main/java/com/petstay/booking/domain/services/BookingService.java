package com.petstay.booking.domain.services;

import com.petstay.booking.domain.exceptions.BusinessRuleException;
import com.petstay.booking.domain.exceptions.ConflictException;
import com.petstay.booking.domain.exceptions.ForbiddenException;
import com.petstay.booking.domain.exceptions.NotFoundException;
import com.petstay.booking.domain.integration.BookingEventPublisher;
import com.petstay.booking.domain.integration.PetIntegration;
import com.petstay.booking.domain.irepositories.BookingRepository;
import com.petstay.booking.domain.irepositories.CapacityRepository;
import com.petstay.booking.domain.irepositories.CatalogRepository;
import com.petstay.booking.domain.irepositories.OccupancyRepository;
import com.petstay.booking.domain.irepositories.TransactionRunner;
import com.petstay.booking.domain.models.Booking;
import com.petstay.booking.domain.models.BookingAddon;
import com.petstay.booking.domain.models.CatalogItem;
import com.petstay.booking.domain.models.NewBooking;
import com.petstay.booking.domain.models.PetSummary;
import com.petstay.booking.domain.models.Requester;
import com.petstay.booking.domain.models.enumerable.BookingStatus;
import com.petstay.booking.domain.models.enumerable.CancellationReason;
import com.petstay.booking.domain.models.enumerable.ServiceCategory;
import com.petstay.booking.domain.models.enumerable.StayStage;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.UUID;

public class BookingService {

    private static final int MAX_DAYS = 30;

    private final BookingRepository bookingRepository;
    private final CatalogRepository catalogRepository;
    private final OccupancyRepository occupancyRepository;
    private final CapacityRepository capacityRepository;
    private final TransactionRunner transactionRunner;
    private final PetIntegration petIntegration;
    private final BookingEventPublisher eventPublisher;
    private final Clock clock;

    public BookingService(
            BookingRepository bookingRepository,
            CatalogRepository catalogRepository,
            OccupancyRepository occupancyRepository,
            CapacityRepository capacityRepository,
            TransactionRunner transactionRunner,
            PetIntegration petIntegration,
            BookingEventPublisher eventPublisher,
            Clock clock) {
        this.bookingRepository = bookingRepository;
        this.catalogRepository = catalogRepository;
        this.occupancyRepository = occupancyRepository;
        this.capacityRepository = capacityRepository;
        this.transactionRunner = transactionRunner;
        this.petIntegration = petIntegration;
        this.eventPublisher = eventPublisher;
        this.clock = clock;
    }

    public Booking create(NewBooking request, Requester requester) {
        if (!requester.isClient()) {
            throw new ForbiddenException("Apenas clientes fazem reservas.");
        }
        validatePeriod(request.startDate(), request.endDate());

        CatalogItem stay = findActiveItem(request.stayId());
        if (!stay.isStay()) {
            throw new BusinessRuleException("Escolha hospedagem ou creche como estadia.");
        }
        if (stay.category() == ServiceCategory.DAYCARE && !request.startDate().equals(request.endDate())) {
            throw new BusinessRuleException("A creche é uma diária: a data de início e de fim devem ser iguais.");
        }
        List<BookingAddon> addons = buildAddons(request.addonIds());

        PetSummary pet = petIntegration.findById(request.petId(), requester)
                .filter(p -> p.ownerId().equals(requester.userId()))
                .orElseThrow(() -> new NotFoundException("Pet não encontrado."));
        if (bookingRepository.existsActiveForPetInPeriod(pet.id(), request.startDate(), request.endDate())) {
            throw new ConflictException(pet.name() + " já tem uma reserva nesse período.");
        }

        Instant now = Instant.now(clock);
        Booking booking = new Booking(
                UUID.randomUUID().toString(),
                requester.userId(),
                requester.name(),
                pet.id(),
                pet.name(),
                stay.id(),
                stay.name(),
                request.startDate(),
                request.endDate(),
                addons,
                calculateTotal(stay, addons, request.startDate(), request.endDate()),
                BookingStatus.PENDING,
                StayStage.WAITING,
                null,
                List.of(),
                false,
                now,
                now);

        int capacity = capacityRepository.find();
        Booking saved = transactionRunner.execute(() -> {
            for (LocalDate day : booking.days()) {
                if (!occupancyRepository.occupy(day, capacity)) {
                    throw new ConflictException("Não há vagas para " + DateRules.format(day) + ".");
                }
            }
            return bookingRepository.save(booking);
        });

        eventPublisher.publishCreated(saved, request.simulateRejection());
        return saved;
    }

    public void confirmPayment(String bookingId) {
        Booking booking = findExisting(bookingId);
        if (booking.status() != BookingStatus.PENDING) {
            return;
        }
        Booking confirmed = bookingRepository.save(
                booking.withStatus(BookingStatus.CONFIRMED, null, Instant.now(clock)));
        eventPublisher.publishConfirmed(confirmed);
    }

    public void rejectPayment(String bookingId) {
        Booking booking = findExisting(bookingId);
        if (booking.status() != BookingStatus.PENDING) {
            return;
        }
        cancelAndRelease(booking, CancellationReason.PAYMENT_REJECTED);
    }

    public Booking cancel(String bookingId, Requester requester) {
        Booking booking = find(bookingId, requester);
        if (!requester.isAdmin() && !booking.belongsTo(requester.userId())) {
            throw new ForbiddenException("Só o dono da reserva pode cancelá-la.");
        }
        if (!booking.isActive()) {
            throw new BusinessRuleException("A reserva já está cancelada.");
        }
        if (booking.stage() != StayStage.WAITING) {
            throw new BusinessRuleException("Não é possível cancelar depois do check-in.");
        }
        if (!requester.isAdmin() && booking.startDate().isBefore(LocalDate.now(clock))) {
            throw new BusinessRuleException("Não é possível cancelar uma reserva que já começou.");
        }
        CancellationReason reason = requester.isAdmin()
                ? CancellationReason.CANCELLED_BY_ADMIN
                : CancellationReason.CANCELLED_BY_CLIENT;
        return cancelAndRelease(booking, reason);
    }

    public Booking find(String bookingId, Requester requester) {
        Booking booking = findExisting(bookingId);
        if (!requester.isStaff() && !booking.belongsTo(requester.userId())) {
            throw new NotFoundException("Reserva não encontrada.");
        }
        return booking;
    }

    public List<Booking> listByClient(Requester requester) {
        return bookingRepository.listByClient(requester.userId());
    }

    private Booking cancelAndRelease(Booking booking, CancellationReason reason) {
        Booking cancelled = transactionRunner.execute(() -> {
            booking.days().forEach(occupancyRepository::release);
            return bookingRepository.save(booking.withStatus(BookingStatus.CANCELLED, reason, Instant.now(clock)));
        });
        eventPublisher.publishCancelled(cancelled);
        return cancelled;
    }

    private Booking findExisting(String bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Reserva não encontrada."));
    }

    private void validatePeriod(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new BusinessRuleException("Informe as datas da reserva.");
        }
        if (end.isBefore(start)) {
            throw new BusinessRuleException("A data de fim deve ser igual ou posterior à de início.");
        }
        if (start.isBefore(LocalDate.now(clock))) {
            throw new BusinessRuleException("Não é possível reservar datas passadas.");
        }
        if (start.plusDays(MAX_DAYS).isBefore(end.plusDays(1))) {
            throw new BusinessRuleException("A reserva pode ter no máximo " + MAX_DAYS + " dias.");
        }
    }

    private CatalogItem findActiveItem(String itemId) {
        return catalogRepository.findById(itemId)
                .filter(CatalogItem::active)
                .orElseThrow(() -> new NotFoundException("Serviço não encontrado."));
    }

    private List<BookingAddon> buildAddons(List<String> ids) {
        if (ids == null) {
            return List.of();
        }
        return new LinkedHashSet<>(ids).stream()
                .map(this::findActiveItem)
                .map(item -> {
                    if (item.isStay()) {
                        throw new BusinessRuleException(item.name() + " não é um serviço adicional.");
                    }
                    return new BookingAddon(item.id(), item.name(), item.price(), false);
                })
                .toList();
    }

    private BigDecimal calculateTotal(CatalogItem stay, List<BookingAddon> addons,
                                      LocalDate start, LocalDate end) {
        long days = start.datesUntil(end.plusDays(1)).count();
        BigDecimal total = stay.price().multiply(BigDecimal.valueOf(days));
        for (BookingAddon addon : addons) {
            total = total.add(addon.price());
        }
        return total;
    }
}
