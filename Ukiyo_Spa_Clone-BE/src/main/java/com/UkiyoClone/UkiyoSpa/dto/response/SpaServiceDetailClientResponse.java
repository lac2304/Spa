package com.UkiyoClone.UkiyoSpa.dto.response;

import java.util.List;

public record SpaServiceDetailClientResponse(
        Long id,
        String name,
        String description,
        String imageUrl,
        String notes,
        Long categoryId, //  Chỉ trả ID thay vì nguyên cục Object
        String categoryName, //  Category để Frontend dễ làm Breadcrumb
        List<ServiceOptionResponse> options,
        List<GalleryImageResponse> gallery
) {
}