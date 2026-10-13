package com.petstay.booking.controller.adapter;

import com.petstay.booking.controller.dto.request.CatalogItemRequest;
import com.petstay.booking.controller.dto.response.CatalogItemResponse;
import com.petstay.booking.domain.models.CatalogItem;
import com.petstay.booking.domain.models.CatalogItemData;

public class CatalogControllerAdapter {
    private CatalogControllerAdapter() {
    }

    public static CatalogItemData castRequest(CatalogItemRequest request) {
        return new CatalogItemData(
                request.name(),
                request.description(),
                request.category(),
                request.price(),
                request.active() == null || request.active());
    }

    public static CatalogItemResponse castResponse(CatalogItem item) {
        return new CatalogItemResponse(
                item.id(),
                item.name(),
                item.description(),
                item.category(),
                item.price(),
                item.active());
    }
}
