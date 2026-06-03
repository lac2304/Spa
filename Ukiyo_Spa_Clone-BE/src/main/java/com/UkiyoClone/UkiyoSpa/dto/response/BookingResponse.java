package com.UkiyoClone.UkiyoSpa.dto.response;

import com.UkiyoClone.UkiyoSpa.model.BookingStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record BookingResponse(
        Long id,
        String customerName,
        String customerEmail,
        String customerPhone,
        String guestName,
        String guestPhone,
        LocalDate bookingDate,
        BigDecimal totalPrice,

        BigDecimal discountApplied,
        String promotionCode,

        BookingStatus status,
        String notes,
        List<BookingDetailResponse> details
) {}