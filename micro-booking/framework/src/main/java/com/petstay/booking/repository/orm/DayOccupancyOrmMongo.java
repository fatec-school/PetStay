package com.petstay.booking.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(value = "day_occupancy")
public record DayOccupancyOrmMongo(
        @Id
        String id,
        int booked
) {
}
