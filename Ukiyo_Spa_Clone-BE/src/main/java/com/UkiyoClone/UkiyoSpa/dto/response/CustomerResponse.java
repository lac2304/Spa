package com.UkiyoClone.UkiyoSpa.dto.response;

public record CustomerResponse(
        Long id,
        String email,
        String firstName,
        String lastName,
        String phone,
        String image,
        boolean isActive
) {
}