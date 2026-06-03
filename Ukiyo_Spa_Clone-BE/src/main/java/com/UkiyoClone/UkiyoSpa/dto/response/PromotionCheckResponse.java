package com.UkiyoClone.UkiyoSpa.dto.response;

import java.math.BigDecimal;

public record PromotionCheckResponse(
        String code,
        Integer discountPercent,
        BigDecimal discountAmount,
        String message // Kèm theo một câu thông báo để Frontend hiển thị chữ màu xanh lá
) {}