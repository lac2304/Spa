package com.UkiyoClone.UkiyoSpa.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record EmployeeRequest(
        @NotBlank(message = "Tên đăng nhập không được để trống")
        String username,

        @Size(min = 6, message = "Mật khẩu phải có ít nhất 6 ký tự")
        String password,

        @NotBlank(message = "Họ tên không được để trống")
        String fullName,

        @NotEmpty(message = "Phải cấp ít nhất 1 Vai trò (Role) cho nhân viên")
        List<Long> roleIds
) {}