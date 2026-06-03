package com.UkiyoClone.UkiyoSpa.dto.request;

import com.UkiyoClone.UkiyoSpa.model.PaymentMethod; // Đảm bảo import đúng đường dẫn Enum của bạn
import jakarta.validation.constraints.NotNull;

public record CustomerPaymentRequest(
        @NotNull(message = "ID lịch hẹn không được để trống")
        Long bookingId,

        @NotNull(message = "Phương thức thanh toán không được để trống")
        PaymentMethod paymentMethod
) {}