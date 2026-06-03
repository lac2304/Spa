package com.UkiyoClone.UkiyoSpa.dto.response;

import java.math.BigDecimal;
import java.time.LocalTime;

public record BookingDetailResponse(
        Long id,
        String serviceName,
        String optionName,
        String staffName,
        LocalTime startTime,
        LocalTime endTime,
        BigDecimal price
) {}