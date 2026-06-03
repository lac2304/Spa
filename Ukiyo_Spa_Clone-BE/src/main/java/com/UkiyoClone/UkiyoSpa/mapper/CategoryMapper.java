package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.*;
import com.UkiyoClone.UkiyoSpa.model.ServiceCategory;
import com.UkiyoClone.UkiyoSpa.model.SpaService;

import java.util.List;
import java.util.stream.Collectors;

public class CategoryMapper {
    // DÀNH CHO CLIENT (Đã được cập nhật bọc toàn bộ Service)
    public static CategoryClientResponse toClientResponse(ServiceCategory category) {
        if (category == null) return null;

        // 1. Map danh sách dịch vụ của danh mục này (Chỉ lấy dịch vụ đang hoạt động)
        List<SpaServiceDetailClientResponse> serviceResponses = category.getServices().stream()
                .filter(SpaService::isActive) // Chỉ lấy dịch vụ đang hiển thị
                .map(service -> new SpaServiceDetailClientResponse(
                        service.getId(),
                        service.getName(),
                        service.getDescription(),
                        service.getImageUrl(),
                        service.getNotes(),
                        category.getId(),
                        category.getName(),
                        // Map mảng options (Gói giá)
                        service.getOptions().stream()
                                .map(opt -> new ServiceOptionResponse(opt.getId(), opt.getOptionName(), opt.getDurationMinutes(), opt.getPrice()))
                                .collect(Collectors.toList()),
                        // Map mảng gallery
                        service.getGalleryImages().stream()
                                .map(img -> new GalleryImageResponse(img.getId(), img.getImageUrl(), img.getAltText(), img.getOrderIndex()))
                                .collect(Collectors.toList())
                ))
                .collect(Collectors.toList());

        // 2. Trả về Response chứa đầy đủ thông tin
        return new CategoryClientResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getHeroImageUrl(),
                serviceResponses // <--- Nhúng mảng dịch vụ vào đây
        );
    }

    // DÀNH CHO ADMIN (Giữ nguyên)
    public static CategoryAdminResponse toAdminResponse(ServiceCategory category) {
        if (category == null) return null;
        return new CategoryAdminResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getHeroImageUrl(),
                category.isActive(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}