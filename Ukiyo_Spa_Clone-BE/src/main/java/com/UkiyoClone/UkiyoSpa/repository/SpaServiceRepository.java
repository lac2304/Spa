package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.SpaService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SpaServiceRepository extends JpaRepository<SpaService, Long> {
    List<SpaService> findByCategoryIdAndIsActiveTrue(Long categoryId);

    List<SpaService> findByIsActiveTrue();
}