package com.petstay.booking.domain.services;

import com.petstay.booking.domain.exceptions.BusinessRuleException;
import com.petstay.booking.domain.exceptions.ForbiddenException;
import com.petstay.booking.domain.exceptions.NotFoundException;
import com.petstay.booking.domain.irepositories.CatalogRepository;
import com.petstay.booking.domain.models.CatalogItem;
import com.petstay.booking.domain.models.CatalogItemData;
import com.petstay.booking.domain.models.Requester;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public class CatalogService {

    private final CatalogRepository catalogRepository;

    public CatalogService(CatalogRepository catalogRepository) {
        this.catalogRepository = catalogRepository;
    }

    public List<CatalogItem> listActive() {
        return catalogRepository.list(true);
    }

    public CatalogItem create(CatalogItemData data, Requester requester) {
        requireAdmin(requester);
        validate(data);
        CatalogItem item = new CatalogItem(UUID.randomUUID().toString(), data.name().trim(), data.description(),
                data.category(), data.price(), data.active());
        return catalogRepository.save(item);
    }

    public CatalogItem update(String id, CatalogItemData data, Requester requester) {
        requireAdmin(requester);
        validate(data);
        CatalogItem current = catalogRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Serviço não encontrado."));
        CatalogItem item = new CatalogItem(current.id(), data.name().trim(), data.description(), data.category(),
                data.price(), data.active());
        return catalogRepository.save(item);
    }

    private void validate(CatalogItemData data) {
        if (data.name() == null || data.name().isBlank()) {
            throw new BusinessRuleException("Informe o nome do serviço.");
        }
        if (data.category() == null) {
            throw new BusinessRuleException("Informe a categoria do serviço.");
        }
        if (data.price() == null || data.price().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessRuleException("O preço deve ser maior que zero.");
        }
    }

    private void requireAdmin(Requester requester) {
        if (!requester.isAdmin()) {
            throw new ForbiddenException("Apenas administradores alteram o catálogo.");
        }
    }
}
