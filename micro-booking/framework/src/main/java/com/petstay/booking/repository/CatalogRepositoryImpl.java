package com.petstay.booking.repository;

import com.petstay.booking.domain.irepositories.CatalogRepository;
import com.petstay.booking.domain.models.CatalogItem;
import com.petstay.booking.repository.adapter.CatalogRepositoryAdapter;
import com.petstay.booking.repository.mongo.CatalogRepositoryWithMongoDB;
import com.petstay.booking.repository.orm.CatalogItemOrmMongo;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Repository
public class CatalogRepositoryImpl implements CatalogRepository {

    private final CatalogRepositoryWithMongoDB repository;

    public CatalogRepositoryImpl(CatalogRepositoryWithMongoDB repository) {
        this.repository = repository;
    }

    @Override
    public CatalogItem save(CatalogItem item) {
        CatalogItemOrmMongo orm = CatalogRepositoryAdapter.castEntity(item);
        CatalogItemOrmMongo ormSave = repository.save(orm);
        return CatalogRepositoryAdapter.castOrm(ormSave);
    }

    @Override
    public Optional<CatalogItem> findById(String id) {
        return repository.findById(id).map(CatalogRepositoryAdapter::castOrm);
    }

    @Override
    public List<CatalogItem> list(boolean activeOnly) {
        List<CatalogItemOrmMongo> items = activeOnly ? repository.findByActiveTrue() : repository.findAll();
        return items.stream()
                .map(CatalogRepositoryAdapter::castOrm)
                .sorted(Comparator.comparing(CatalogItem::category).thenComparing(CatalogItem::price,
                        Comparator.reverseOrder()))
                .toList();
    }
}
