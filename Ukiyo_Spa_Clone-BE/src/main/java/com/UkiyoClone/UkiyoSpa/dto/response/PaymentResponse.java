package com.UkiyoClone.UkiyoSpa.dto.response;

import com.UkiyoClone.UkiyoSpa.model.PaymentMethod;
import com.UkiyoClone.UkiyoSpa.model.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long id,
        Long bookingId,
        BigDecimal amount,
        PaymentMethod paymentMethod,
        LocalDateTime createdAt
) {}