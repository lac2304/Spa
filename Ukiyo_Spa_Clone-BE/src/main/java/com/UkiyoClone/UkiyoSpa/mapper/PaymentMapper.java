package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.PaymentResponse;
import com.UkiyoClone.UkiyoSpa.model.Payment;

public class PaymentMapper {
    public static PaymentResponse toResponse(Payment payment) {
        if (payment == null) return null;

        Long bookingId = (payment.getBooking() != null) ? payment.getBooking().getId() : null;

        return new PaymentResponse(
                payment.getId(),
                bookingId,
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getCreatedAt()
        );
    }
}