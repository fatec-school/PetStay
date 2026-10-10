package com.petstay.pet.repository.orm;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(value = "pet")
public record PetOrmMongo(
        @Id
        String id,
        @Indexed
        String ownerId,
        String name,
        String species,
        String breed,
        String size,
        String vaccines,
        String notes,
        Instant createdAt
) {
}
