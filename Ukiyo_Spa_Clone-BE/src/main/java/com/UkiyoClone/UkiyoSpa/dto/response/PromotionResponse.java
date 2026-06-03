package com.UkiyoClone.UkiyoSpa.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PromotionResponse(
        Long id,
        String code,
        String description,
        Integer discountPercent,
        BigDecimal discountAmount,
        LocalDateTime startDate,
        LocalDateTime endDate,
        boolean isActive
) {
}