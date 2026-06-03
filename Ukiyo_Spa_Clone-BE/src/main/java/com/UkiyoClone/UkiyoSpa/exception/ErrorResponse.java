package com.UkiyoClone.UkiyoSpa.exception;

import java.time.LocalDateTime;

public record ErrorResponse(
        LocalDateTime timestamp, // Thời gian xảy ra lỗi (VD: 2026-03-24T10:00:00)
        int status,              // Mã lỗi HTTP (VD: 404, 500)
        String error,            // Tên lỗi ngắn gọn (VD: Not Found)
        String message,          // Lời nhắn chi tiết (VD: Không tìm thấy dịch vụ số 99)
        String path              // Đường dẫn API bị lỗi (VD: /api/v1/services/99)
) {
}