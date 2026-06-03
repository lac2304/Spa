package com.UkiyoClone.UkiyoSpa.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record SpaServiceAdminResponse(
        Long id,
        String name,
        String description,
        String imageUrl,
        boolean isActive,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        CategoryAdminResponse category, // <--- SỬA Ở ĐÂY
        List<ServiceOptionResponse> options,
        List<GalleryImageResponse> gallery
) {
}