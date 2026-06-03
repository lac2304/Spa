package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.util.List;

public record BookingRequest(
        @Email(message = "Email không đúng định dạng")
        String customerEmail,

        String guestName,
        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0")
        String guestPhone,

        @NotNull(message = "Ngày đặt không được để trống")
        LocalDate bookingDate,
        String notes,

        String promotionCode,

        @NotEmpty(message = "Phải chọn ít nhất một dịch vụ")
        List<BookingDetailRequest> details
) {}