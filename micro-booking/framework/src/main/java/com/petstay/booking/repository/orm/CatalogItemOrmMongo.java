package com.petstay.booking.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.math.BigDecimal;

@Document(value = "catalog_item")
public record CatalogItemOrmMongo(
        @Id
        String id,
        String name,
        String description,
        String category,
        @Field(targetType = FieldType.DECIMAL128)
        BigDecimal price,
        boolean active
) {
}
