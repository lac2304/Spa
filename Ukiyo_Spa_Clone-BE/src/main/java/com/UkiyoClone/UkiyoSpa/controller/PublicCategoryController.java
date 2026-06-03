package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.response.CategoryClientResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.SpaServiceListClientResponse;
import com.UkiyoClone.UkiyoSpa.service.ServiceCategoryService;
import com.UkiyoClone.UkiyoSpa.service.SpaServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public/categories")
@RequiredArgsConstructor
public class PublicCategoryController {

    private final ServiceCategoryService categoryService;
    private final SpaServiceService spaServiceService;

    // Lấy toàn bộ category
    @GetMapping
    public ResponseEntity<List<CategoryClientResponse>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllActiveCategories());
    }

    // Lấy toàn bộ service của category với categoryId
    @GetMapping("/{categoryId}")
    public ResponseEntity<List<SpaServiceListClientResponse>> getServicesByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(spaServiceService.getActiveServicesByCategory(categoryId));
    }
}