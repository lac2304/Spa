package com.UkiyoClone.UkiyoSpa.dto.response;

import java.math.BigDecimal;

public record ServiceOptionResponse(
        Long id,
        String optionName,
        int durationMinutes,
        BigDecimal price
) {
}
