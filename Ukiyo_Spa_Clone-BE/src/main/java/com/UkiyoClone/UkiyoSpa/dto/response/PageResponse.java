package com.UkiyoClone.UkiyoSpa.dto.response;

import java.util.List;

public record PageResponse<T>(
        List<T> content,       // Danh sách dữ liệu chính (services, categories...)
        int pageNo,            // Trang hiện tại (Bắt đầu từ 0)
        int pageSize,          // Số lượng phần tử trên 1 trang
        long totalElements,    // Tổng số lượng tất cả phần tử trong DB
        int totalPages,        // Tổng số trang
        boolean last           // Cờ báo hiệu đây có phải trang cuối cùng không
) {
}