package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PromotionRequest(
        @NotBlank(message = "Mã khuyến mãi không được để trống")
        @Pattern(regexp = "^[A-Z0-9]+$", message = "Mã khuyến mãi chỉ được chứa chữ cái in hoa và số, không khoảng trắng (VD: SUMMER2026)")
        String code,

        @NotBlank(message = "Mô tả khuyến mãi không được để trống")
        String description,

        @Min(value = 0, message = "Phần trăm giảm giá không được là số âm")
        @Max(value = 100, message = "Phần trăm giảm giá tối đa là 100%")
        Integer discountPercent,

        @DecimalMin(value = "0.0", message = "Số tiền giảm giá không được âm")
        BigDecimal discountAmount,

        @NotNull(message = "Ngày giờ bắt đầu không được để trống")
        LocalDateTime startDate,

        @NotNull(message = "Ngày giờ kết thúc không được để trống")
        LocalDateTime endDate
) {
}