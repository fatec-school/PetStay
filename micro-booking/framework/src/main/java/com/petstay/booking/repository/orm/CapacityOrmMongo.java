package com.petstay.booking.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(value = "capacity")
public record CapacityOrmMongo(
        @Id
        String id,
        int dailyCapacity
) {
}
