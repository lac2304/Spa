package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.PromotionResponse;
import com.UkiyoClone.UkiyoSpa.model.Promotion;

public class PromotionMapper {
    public static PromotionResponse toResponse(Promotion promotion) {
        if (promotion == null) return null;

        return new PromotionResponse(
                promotion.getId(),
                promotion.getCode(),
                promotion.getDescription(),
                promotion.getDiscountPercent(),
                promotion.getDiscountAmount(),
                promotion.getStartDate(),
                promotion.getEndDate(),
                promotion.isActive()
        );
    }
}