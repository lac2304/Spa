package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record StaffRequest(
        @NotBlank(message = "Tên kỹ thuật viên không được để trống")
        String fullName,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0")
        String phone,

        @NotBlank(message = "Chuyên môn không được để trống")
        String specialty,

        String image,

        @Valid
        List<StaffScheduleRequest> schedules
) {
}