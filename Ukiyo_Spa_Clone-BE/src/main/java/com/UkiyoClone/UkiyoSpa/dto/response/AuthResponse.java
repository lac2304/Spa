package com.UkiyoClone.UkiyoSpa.dto.response;

import java.util.List;

public record AuthResponse(
        String token,
        String message,
        String username,
        String fullName,
        String image,
        List<String> authorities
) {
}
