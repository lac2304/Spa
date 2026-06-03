package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record GalleryImageRequest(
        @NotBlank(message = "Dữ liệu ảnh không được để trống")
        String imageUrl,

        String altText,
        Integer orderIndex
) {}