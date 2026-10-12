package com.petstay.booking.domain.irepositories;

import com.petstay.booking.domain.models.CatalogItem;

import java.util.List;
import java.util.Optional;

public interface CatalogRepository {
    CatalogItem save(CatalogItem item);

    Optional<CatalogItem> findById(String id);

    List<CatalogItem> list(boolean activeOnly);
}
