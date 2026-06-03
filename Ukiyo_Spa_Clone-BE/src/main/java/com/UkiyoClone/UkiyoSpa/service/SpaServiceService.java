package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.GalleryImageRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.GalleryImageUpdateRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.SpaServiceRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.*;

import java.util.List;

public interface SpaServiceService {
    // --- LUỒNG PUBLIC (KHÁCH HÀNG) ---
    List<SpaServiceListClientResponse> getAllActiveServices(); // Lấy toàn bộ service
    List<SpaServiceListClientResponse> getActiveServicesByCategory(Long categoryId); // Lấy service theo danh mục
    SpaServiceDetailClientResponse getActiveServiceById(Long id); // Chỉ trả về nếu isActive = true

    // --- LUỒNG ADMIN (CẦN QUYỀN) ---
    PageResponse<SpaServiceAdminResponse> getAllServicesForAdmin(int pageNo, int pageSize, String sortBy, String sortDir);
    SpaServiceAdminResponse getServiceByIdForAdmin(Long id); // Trả về tất cả, kể cả dịch vụ đã ẩn
    SpaServiceAdminResponse createService(SpaServiceRequest request);
    SpaServiceAdminResponse updateService(Long id, SpaServiceRequest request);
    void toggleServiceStatus(Long id); // Xóa mềm

    // Thêm ảnh vào Gallery của 1 Service
    List<GalleryImageResponse> addImagesToService(Long serviceId, List<GalleryImageRequest> requests);
    void updateGalleryImageInfo(Long imageId, GalleryImageUpdateRequest request);
    void deleteGalleryImage(Long imageId);
}