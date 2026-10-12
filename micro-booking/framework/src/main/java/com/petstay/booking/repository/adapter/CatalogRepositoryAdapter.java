package com.petstay.booking.repository.adapter;

import com.petstay.booking.domain.models.CatalogItem;
import com.petstay.booking.domain.models.enumerable.ServiceCategory;
import com.petstay.booking.repository.orm.CatalogItemOrmMongo;

public class CatalogRepositoryAdapter {
    private CatalogRepositoryAdapter() {
    }

    public static CatalogItem castOrm(CatalogItemOrmMongo orm) {
        return new CatalogItem(
                orm.id(),
                orm.name(),
                orm.description(),
                ServiceCategory.valueOf(orm.category()),
                orm.price(),
                orm.active());
    }

    public static CatalogItemOrmMongo castEntity(CatalogItem entity) {
        return new CatalogItemOrmMongo(
                entity.id(),
                entity.name(),
                entity.description(),
                entity.category().name(),
                entity.price(),
                entity.active());
    }
}
