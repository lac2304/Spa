package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public record CustomerBookingRequest(
        @NotNull(message = "Ngày đặt không được để trống")
        LocalDate bookingDate,

        String notes,

        String promotionCode, // Có thể để trống nếu không có mã

        @NotEmpty(message = "Phải chọn ít nhất một dịch vụ")
        @Valid
        List<BookingDetailRequest> details
) {}