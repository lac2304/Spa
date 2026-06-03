package com.UkiyoClone.UkiyoSpa.dto.response;

import java.time.LocalDateTime;

public record CategoryAdminResponse(
        Long id,
        String name,
        String description,
        String heroImageUrl,
        boolean isActive, // Quan trọng để Admin biết nó đang ẩn hay hiện
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}