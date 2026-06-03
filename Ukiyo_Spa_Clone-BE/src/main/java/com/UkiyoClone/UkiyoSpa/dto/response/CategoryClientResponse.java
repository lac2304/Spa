package com.UkiyoClone.UkiyoSpa.dto.response;

import java.util.List;

public record CategoryClientResponse(
        Long id,
        String name,
        String description,
        String heroImageUrl,
        List<SpaServiceDetailClientResponse> services // <--- Bổ sung mảng này
) {
}