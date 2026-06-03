package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.SpaServiceAdminResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.SpaServiceDetailClientResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.SpaServiceListClientResponse;
import com.UkiyoClone.UkiyoSpa.model.SpaService;

public class SpaServiceMapper {

    // 1. CHO CLIENT (DANH SÁCH RÚT GỌN)
    public static SpaServiceListClientResponse toClientListResponse(SpaService service) {
        if (service == null) return null;
        return new SpaServiceListClientResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                service.getImageUrl()
        );
    }

    // 2. CHO CLIENT (CHI TIẾT ĐẦY ĐỦ)
    public static SpaServiceDetailClientResponse toClientDetailResponse(SpaService service) {
        if (service == null) return null;
        return new SpaServiceDetailClientResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                service.getImageUrl(),
                service.getNotes(),
                service.getCategory() != null ? service.getCategory().getId() : null,
                service.getCategory() != null ? service.getCategory().getName() : null,
                service.getOptions() != null ? service.getOptions().stream().map(ServiceOptionMapper::toResponse).toList() : null,
                service.getGalleryImages() != null ? service.getGalleryImages().stream().map(GalleryImageMapper::toResponse).toList() : null
        );
    }

    // DÀNH CHO ADMIN
    public static SpaServiceAdminResponse toAdminResponse(SpaService service) {
        if (service == null) return null;

        return new SpaServiceAdminResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                service.getImageUrl(),
                service.isActive(), // Admin cần biết nó đang bật hay tắt
                service.getNotes(),
                service.getCreatedAt(),
                service.getUpdatedAt(),
                CategoryMapper.toAdminResponse(service.getCategory()),
                service.getOptions() != null ? service.getOptions().stream().map(ServiceOptionMapper::toResponse).toList() : null,
                service.getGalleryImages() != null ? service.getGalleryImages().stream()
                        .map(GalleryImageMapper::toResponse).toList() : null
        );
    }
}