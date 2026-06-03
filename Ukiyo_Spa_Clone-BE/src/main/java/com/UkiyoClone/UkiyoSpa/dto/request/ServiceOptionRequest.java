package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ServiceOptionRequest(
        Long id,
        @NotBlank(message = "Tên gói không được để trống")
        String optionName,

        @Min(value = 1, message = "Thời lượng thực hiện phải lớn hơn 0 phút")
        int durationMinutes,

        @NotNull(message = "Giá tiền không được để trống")
        @DecimalMin(value = "0.0", message = "Giá tiền không được phép âm")
        BigDecimal price
) {}