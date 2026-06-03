package com.UkiyoClone.UkiyoSpa.dto.response;

import java.util.List;

public record RoleResponse(
        Long id,
        String name,
        String description,
        List<PermissionResponse> permissions // Danh sách các quyền của Role này
) {
}