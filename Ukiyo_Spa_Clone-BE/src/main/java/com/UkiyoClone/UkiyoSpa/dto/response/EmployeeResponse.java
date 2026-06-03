package com.UkiyoClone.UkiyoSpa.dto.response;

import java.util.List;

public record EmployeeResponse(
        Long id,
        String username,
        String fullName,
        boolean isActive,
        List<String> roles // Chỉ cần trả về tên các Role: ["ROLE_ADMIN", "ROLE_CASHIER"]
) {
}