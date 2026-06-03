package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalTime;

public record StaffScheduleRequest(
        @NotBlank(message = "Thứ trong tuần không được để trống (VD: MONDAY, TUESDAY)")
        String dayOfWeek,

        @NotNull(message = "Giờ bắt đầu ca không được để trống")
        LocalTime startTime,

        @NotNull(message = "Giờ kết thúc ca không được để trống")
        LocalTime endTime
) {
}