package com.petstay.booking.repository.orm;

import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.math.BigDecimal;

public record AddonOrmMongo(
        String serviceId,
        String name,
        @Field(targetType = FieldType.DECIMAL128)
        BigDecimal price,
        boolean done
) {
}
