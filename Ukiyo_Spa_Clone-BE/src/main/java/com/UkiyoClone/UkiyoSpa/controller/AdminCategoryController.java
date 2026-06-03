package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.request.CategoryRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.CategoryAdminResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.service.ServiceCategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/categories")
@RequiredArgsConstructor
public class AdminCategoryController {

    private final ServiceCategoryService categoryService;

    @GetMapping
    @PreAuthorize("hasAuthority('SERVICE_READ')")
    public ResponseEntity<PageResponse<CategoryAdminResponse>> getAllCategoriesForAdmin(
            @RequestParam(value = "pageNo", defaultValue = "0", required = false) int pageNo,
            @RequestParam(value = "pageSize", defaultValue = "5", required = false) int pageSize,
            @RequestParam(value = "sortBy", defaultValue = "id", required = false) String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc", required = false) String sortDir
    ) {
        return ResponseEntity.ok(categoryService.getAllCategoriesForAdmin(pageNo, pageSize, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SERVICE_READ')")
    public ResponseEntity<CategoryAdminResponse> getCategoryByIdForAdmin(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.getCategoryByIdForAdmin(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('SERVICE_CREATE')")
    public ResponseEntity<CategoryAdminResponse> createCategory(@Valid @RequestBody CategoryRequest request) {
        return new ResponseEntity<>(categoryService.createCategory(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SERVICE_UPDATE')")
    public ResponseEntity<CategoryAdminResponse> updateCategory(@PathVariable Long id,@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.ok(categoryService.updateCategory(id, request));
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasAuthority('SERVICE_DELETE')")
    public ResponseEntity<String> toggleCategoryStatus(@PathVariable Long id) {
        categoryService.toggleCategoryStatus(id); // Đổi tên hàm trong service tương ứng
        return ResponseEntity.ok("Đã thay đổi trạng thái danh mục thành công!");
    }
}