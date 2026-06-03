package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.request.GalleryImageRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.GalleryImageUpdateRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.SpaServiceRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.GalleryImageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.SpaServiceAdminResponse;
import com.UkiyoClone.UkiyoSpa.service.SpaServiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/services")
@RequiredArgsConstructor
public class AdminSpaServiceController {

    private final SpaServiceService spaServiceService;

    @GetMapping
    @PreAuthorize("hasAuthority('SERVICE_READ')")
    public ResponseEntity<PageResponse<SpaServiceAdminResponse>> getAllServicesForAdmin(
            @RequestParam(value = "pageNo", defaultValue = "0", required = false) int pageNo,
            @RequestParam(value = "pageSize", defaultValue = "5", required = false) int pageSize,
            @RequestParam(value = "sortBy", defaultValue = "id", required = false) String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc", required = false) String sortDir
    ) {
        return ResponseEntity.ok(spaServiceService.getAllServicesForAdmin(pageNo, pageSize, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SERVICE_READ')")
    public ResponseEntity<SpaServiceAdminResponse> getServiceByIdForAdmin(@PathVariable Long id) {
        return ResponseEntity.ok(spaServiceService.getServiceByIdForAdmin(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('SERVICE_CREATE')")
    public ResponseEntity<SpaServiceAdminResponse> createService(@Valid @RequestBody SpaServiceRequest request) {
        return new ResponseEntity<>(spaServiceService.createService(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SERVICE_UPDATE')")
    public ResponseEntity<SpaServiceAdminResponse> updateService(@PathVariable Long id,@Valid @RequestBody SpaServiceRequest request) {
        return ResponseEntity.ok(spaServiceService.updateService(id, request));
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasAuthority('SERVICE_DELETE')")
    public ResponseEntity<String> toggleServiceStatus(@PathVariable Long id) {
        spaServiceService.toggleServiceStatus(id); // Đổi tên hàm trong service tương ứng
        return ResponseEntity.ok("Đã thay đổi trạng thái dịch vụ thành công!");
    }

    // THÊM ẢNH VÀO GALLERY
    @PostMapping("/{serviceId}/gallery")
    @PreAuthorize("hasAuthority('SERVICE_UPDATE')")
    public ResponseEntity<List<GalleryImageResponse>> addGalleryImages(
            @PathVariable Long serviceId,
            @Valid @RequestBody List<GalleryImageRequest> requests
    ) {
        return ResponseEntity.ok(spaServiceService.addImagesToService(serviceId, requests));
    }

    @PutMapping("/gallery/{imageId}")
    @PreAuthorize("hasAuthority('SERVICE_UPDATE')")
    public ResponseEntity<String> updateGalleryImage(
            @PathVariable Long imageId,
            @RequestBody GalleryImageUpdateRequest request
    ) {
        spaServiceService.updateGalleryImageInfo(imageId, request);
        return ResponseEntity.ok("Đã cập nhật thông tin ảnh!");
    }

    // XÓA 1 ẢNH KHỎI GALLERY
    @DeleteMapping("/gallery/{imageId}")
    @PreAuthorize("hasAuthority('SERVICE_UPDATE')")
    public ResponseEntity<String> deleteGalleryImage(@PathVariable Long imageId) {
        spaServiceService.deleteGalleryImage(imageId);
        return ResponseEntity.ok("Đã xóa ảnh thành công!");
    }
}