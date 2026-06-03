package com.UkiyoClone.UkiyoSpa.dto.response;

public record SpaServiceListClientResponse(
        Long id,
        String name,
        String description,
        String imageUrl
) {
}