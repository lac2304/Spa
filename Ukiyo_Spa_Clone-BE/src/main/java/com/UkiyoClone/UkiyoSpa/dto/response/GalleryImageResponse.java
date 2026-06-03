package com.UkiyoClone.UkiyoSpa.dto.response;

public record GalleryImageResponse(
        Long id,
        String imageUrl,
        String altText,
        Integer orderIndex
) {
}
