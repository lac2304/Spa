package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.GalleryImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GalleryImageRepository extends JpaRepository<GalleryImage, Long> {
    // Tìm tất cả ảnh theo ID danh mục
    List<GalleryImage> findByCategoryId(Long categoryId);

    // Tìm tất cả ảnh theo ID danh mục, sắp xếp theo thứ tự (order_index)
    List<GalleryImage> findByCategoryIdOrderByOrderIndexAsc(Long categoryId);
}
