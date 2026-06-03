package com.UkiyoClone.UkiyoSpa.dto.request;

import com.UkiyoClone.UkiyoSpa.model.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record PaymentRequest(
        @NotNull(message = "Mã lịch hẹn không được để trống")
        Long bookingId,

        BigDecimal amount,

        @NotNull(message = "Phương thức thanh toán không được để trống")
        PaymentMethod paymentMethod,

        String transactionId
) {}