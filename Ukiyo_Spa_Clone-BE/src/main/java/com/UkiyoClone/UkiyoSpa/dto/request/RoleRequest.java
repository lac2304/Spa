package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record RoleRequest(
        @NotBlank(message = "Tên Vai trò không được để trống")
        String name,

        String description,

        @NotEmpty(message = "Phải chọn ít nhất 1 quyền cho Vai trò này")
        List<Long> permissionIds
) {}