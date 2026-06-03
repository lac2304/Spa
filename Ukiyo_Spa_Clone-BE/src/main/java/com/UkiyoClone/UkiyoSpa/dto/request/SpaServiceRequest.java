package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record SpaServiceRequest(
        @NotNull(message = "Vui lòng chọn danh mục cho dịch vụ")
        Long categoryId,

        @NotBlank(message = "Tên dịch vụ không được để trống")
        String name,

        @NotBlank(message = "Mô tả không được để trống")
        String description,

        String imageUrl,

        @NotEmpty(message = "Dịch vụ phải có ít nhất 1 gói giá (Option)")
        @Valid
        List<ServiceOptionRequest> options,

        @Valid
        List<GalleryImageRequest> gallery
) {}