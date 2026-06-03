package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, Long> {
    // Hàm dùng để tìm mã giảm giá
    Optional<Promotion> findByCode(String code);

    // Hàm để check trùng mã lúc tạo mới
    boolean existsByCode(String code);
}