package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.CategoryRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.*;

import java.util.List;

public interface ServiceCategoryService {
    // --- LUỒNG PUBLIC ---
    List<CategoryClientResponse> getAllActiveCategories(); // Public

    // --- LUỒNG ADMIN ---
    PageResponse<CategoryAdminResponse> getAllCategoriesForAdmin(int pageNo, int pageSize, String sortBy, String sortDir);
    CategoryAdminResponse getCategoryByIdForAdmin(Long id);
    CategoryAdminResponse createCategory(CategoryRequest request);
    CategoryAdminResponse updateCategory(Long id, CategoryRequest request);
    void toggleCategoryStatus(Long id); // Xóa mềm
}