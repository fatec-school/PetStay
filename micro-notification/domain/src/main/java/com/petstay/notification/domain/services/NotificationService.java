package com.petstay.notification.domain.services;

import com.petstay.notification.domain.exceptions.NotFoundException;
import com.petstay.notification.domain.irepositories.NotificationRepository;
import com.petstay.notification.domain.models.Notification;
import com.petstay.notification.domain.models.Requester;
import com.petstay.notification.domain.models.enumerable.NotificationType;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

public class NotificationService {

    public static final String REASON_PAYMENT_REJECTED = "PAYMENT_REJECTED";

    private static final DateTimeFormatter DAY_MONTH = DateTimeFormatter.ofPattern("dd/MM");

    private final NotificationRepository notificationRepository;
    private final Clock clock;

    public NotificationService(NotificationRepository notificationRepository, Clock clock) {
        this.notificationRepository = notificationRepository;
        this.clock = clock;
    }

    public Notification bookingConfirmed(String bookingId, String clientId, String petName,
                                         LocalDate startDate, LocalDate endDate) {
        String message = "Esperamos " + petName + " " + period(startDate, endDate) + ".";
        return create(clientId, NotificationType.BOOKING_CONFIRMED, "Reserva confirmada!", message, bookingId);
    }

    public Notification bookingCancelled(String bookingId, String clientId, String petName,
                                         LocalDate startDate, LocalDate endDate, String reason) {
        String message;
        if (REASON_PAYMENT_REJECTED.equals(reason)) {
            message = "Pagamento recusado. Tente outro cartão para garantir a vaga.";
        } else {
            message = "A reserva de " + petName + " " + period(startDate, endDate) + " foi cancelada.";
        }
        return create(clientId, NotificationType.BOOKING_CANCELLED, "Reserva cancelada", message, bookingId);
    }

    public Notification petReady(String bookingId, String clientId, String petName) {
        String message = petName + " está pronto para retirada!";
        return create(clientId, NotificationType.PET_READY, "Pet pronto", message, bookingId);
    }

    public List<Notification> list(Requester requester, boolean unreadOnly) {
        return notificationRepository.listByUser(requester.userId(), unreadOnly);
    }

    public Notification markAsRead(String id, Requester requester) {
        Notification notification = notificationRepository.findById(id)
                .filter(n -> n.belongsTo(requester.userId()))
                .orElseThrow(() -> new NotFoundException("Notificação não encontrada."));
        if (notification.read()) {
            return notification;
        }
        return notificationRepository.save(notification.markAsRead());
    }

    private Notification create(String userId, NotificationType type, String title, String message,
                                String bookingId) {
        Notification notification = new Notification(
                UUID.randomUUID().toString(),
                userId,
                type,
                title,
                message,
                bookingId,
                false,
                Instant.now(clock));
        return notificationRepository.save(notification);
    }

    private String period(LocalDate startDate, LocalDate endDate) {
        if (endDate == null || endDate.equals(startDate)) {
            return "no dia " + startDate.format(DAY_MONTH);
        }
        return "de " + startDate.format(DAY_MONTH) + " a " + endDate.format(DAY_MONTH);
    }
}
