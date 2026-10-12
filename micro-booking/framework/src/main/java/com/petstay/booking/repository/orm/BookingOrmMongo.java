package com.petstay.booking.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Document(value = "booking")
public record BookingOrmMongo(
        @Id
        String id,
        @Indexed
        String clientId,
        String clientName,
        @Indexed
        String petId,
        String petName,
        String stayId,
        String stayName,
        @Indexed
        LocalDate startDate,
        LocalDate endDate,
        List<AddonOrmMongo> addons,
        @Field(targetType = FieldType.DECIMAL128)
        BigDecimal totalPrice,
        @Indexed
        String status,
        String stage,
        String cancellationReason,
        List<NoteOrmMongo> notes,
        boolean readyNotified,
        Instant createdAt,
        Instant updatedAt
) {
}
