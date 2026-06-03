package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.CategoryRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.*;
import com.UkiyoClone.UkiyoSpa.exception.DuplicateResourceException;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.CategoryMapper;
import com.UkiyoClone.UkiyoSpa.model.ServiceCategory;
import com.UkiyoClone.UkiyoSpa.model.SpaService;
import com.UkiyoClone.UkiyoSpa.repository.ServiceCategoryRepository;
import com.UkiyoClone.UkiyoSpa.service.ServiceCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ServiceCategoryServiceImpl implements ServiceCategoryService {

    private final ServiceCategoryRepository categoryRepository;

    // ==========================================
    // LUỒNG DÀNH CHO KHÁCH HÀNG
    // ==========================================
    @Override
    @Transactional(readOnly = true)
    public List<CategoryClientResponse> getAllActiveCategories() {
        List<ServiceCategory> categories = categoryRepository.findByIsActiveTrue();
        return categories.stream()
                .map(CategoryMapper::toClientResponse)
                .collect(Collectors.toList());
    }

    // ==========================================
    // LUỒNG DÀNH CHO ADMIN
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CategoryAdminResponse> getAllCategoriesForAdmin(int pageNo, int pageSize, String sortBy, String sortDir) {
        // Cấu hình sắp xếp (Tăng dần hay Giảm dần)
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        // Tạo đối tượng phân trang
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        // Query Database (JPA sẽ tự động thêm LIMIT và OFFSET vào câu lệnh SQL)
        Page<ServiceCategory> categories = categoryRepository.findAll(pageable);

        // Map dữ liệu sang DTO
        List<CategoryAdminResponse> content = categories.getContent().stream()
                .map(CategoryMapper::toAdminResponse).toList();

        // Đóng gói vào PageResponse
        return new PageResponse<>(content, categories.getNumber(), categories.getSize(),
                categories.getTotalElements(), categories.getTotalPages(), categories.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryAdminResponse getCategoryByIdForAdmin(Long id) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục"));
        return CategoryMapper.toAdminResponse(category);
    }

    @Override
    @Transactional
    public CategoryAdminResponse createCategory(CategoryRequest request) {
        if (categoryRepository.existsByName(request.name())) {
            throw new DuplicateResourceException("Tên danh mục đã tồn tại!");
        }

        ServiceCategory category = new ServiceCategory();
        category.setName(request.name());
        category.setDescription(request.description());
        category.setHeroImageUrl(request.heroImageUrl());
        category.setActive(true); // Đảm bảo trạng thái mặc định

        return CategoryMapper.toAdminResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryAdminResponse updateCategory(Long id, CategoryRequest request) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục"));

        if (!category.getName().equals(request.name()) && categoryRepository.existsByName(request.name())) {
            throw new DuplicateResourceException("Tên danh mục đã tồn tại!");
        }

        category.setName(request.name());
        category.setDescription(request.description());
        category.setHeroImageUrl(request.heroImageUrl());

        return CategoryMapper.toAdminResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void toggleCategoryStatus(Long id) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục!"));
        category.setActive(!category.isActive());
        categoryRepository.save(category);
    }
}