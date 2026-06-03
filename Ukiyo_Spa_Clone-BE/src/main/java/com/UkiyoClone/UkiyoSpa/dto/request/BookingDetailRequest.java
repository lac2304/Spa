package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.NotNull;
import java.time.LocalTime;

public record BookingDetailRequest(
        Long id, // Dùng khi CẬP NHẬT để xác định dòng dịch vụ nào
        @NotNull(message = "Dịch vụ không được để trống")

        Long serviceId,
        @NotNull(message = "Gói dịch vụ không được để trống")

        Long optionId,
        Long staffId, // Đây là nơi Admin sẽ chọn nhân viên thay vì "null"

        @NotNull(message = "Giờ bắt đầu không được để trống")
        LocalTime startTime
) {}