package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Tài khoản không được để trống")
        String username,

        @NotBlank(message = "Mật khẩu không được để trống")
        String password
) {}