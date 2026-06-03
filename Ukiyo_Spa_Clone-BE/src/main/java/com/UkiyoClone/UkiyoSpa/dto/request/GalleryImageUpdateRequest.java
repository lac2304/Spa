package com.UkiyoClone.UkiyoSpa.dto.request;

public record GalleryImageUpdateRequest(
        String altText,
        Integer orderIndex
) {}