package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.PromotionRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PromotionCheckResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PromotionResponse;
import com.UkiyoClone.UkiyoSpa.exception.DuplicateResourceException;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.PromotionMapper;
import com.UkiyoClone.UkiyoSpa.model.Promotion;
import com.UkiyoClone.UkiyoSpa.repository.PromotionRepository;
import com.UkiyoClone.UkiyoSpa.service.PromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PromotionServiceImpl implements PromotionService {

    private final PromotionRepository promotionRepository;

    @Override
    @Transactional(readOnly = true)
    public PromotionCheckResponse checkPromotionCode(String code) {
        // Tìm mã trong Database
        Promotion promotion = promotionRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Mã giảm giá không tồn tại!"));

        // Kiểm tra trạng thái Active
        if (!promotion.isActive()) {
            throw new IllegalArgumentException("Mã giảm giá này đã bị khóa hoặc không còn sử dụng được!");
        }

        LocalDateTime now = LocalDateTime.now();

        // Kiểm tra thời gian bắt đầu
        if (now.isBefore(promotion.getStartDate())) {
            throw new IllegalArgumentException("Mã giảm giá này chưa đến thời gian áp dụng!");
        }

        // Kiểm tra thời gian kết thúc
        if (now.isAfter(promotion.getEndDate())) {
            throw new IllegalArgumentException("Mã giảm giá này đã hết hạn!");
        }

        // Nếu vượt qua mọi bài kiểm tra -> Trả về thông tin cho Frontend
        return new PromotionCheckResponse(
                promotion.getCode(),
                promotion.getDiscountPercent(),
                promotion.getDiscountAmount(),
                "Áp dụng mã giảm giá thành công!"
        );
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<PromotionResponse> getAllPromotions(int pageNo, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        Page<Promotion> promotions = promotionRepository.findAll(pageable);
        List<PromotionResponse> content = promotions.getContent().stream().map(PromotionMapper::toResponse).toList();

        return new PageResponse<>(content, promotions.getNumber(), promotions.getSize(),
                promotions.getTotalElements(), promotions.getTotalPages(), promotions.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public PromotionResponse getPromotionById(Long id) {
        return promotionRepository.findById(id)
                .map(PromotionMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Khuyến mãi!"));
    }

    @Override
    @Transactional
    public PromotionResponse createPromotion(PromotionRequest request) {
        // 1. Kiểm tra logic ngày giờ và mức giảm
        validatePromotionLogic(request);

        if (promotionRepository.existsByCode(request.code())) {
            throw new DuplicateResourceException("Mã khuyến mãi này đã tồn tại!");
        }

        Promotion promotion = new Promotion();
        promotion.setCode(request.code());
        promotion.setDescription(request.description());
        promotion.setDiscountPercent(request.discountPercent());
        promotion.setDiscountAmount(request.discountAmount());
        promotion.setStartDate(request.startDate());
        promotion.setEndDate(request.endDate());
        promotion.setActive(true);

        return PromotionMapper.toResponse(promotionRepository.save(promotion));
    }

    @Override
    @Transactional
    public PromotionResponse updatePromotion(Long id, PromotionRequest request) {
        validatePromotionLogic(request);

        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Khuyến mãi!"));

        if (!promotion.getCode().equals(request.code()) && promotionRepository.existsByCode(request.code())) {
            throw new DuplicateResourceException("Mã khuyến mãi này đã được sử dụng!");
        }

        promotion.setCode(request.code());
        promotion.setDescription(request.description());
        promotion.setDiscountPercent(request.discountPercent());
        promotion.setDiscountAmount(request.discountAmount());
        promotion.setStartDate(request.startDate());
        promotion.setEndDate(request.endDate());

        return PromotionMapper.toResponse(promotionRepository.save(promotion));
    }

    @Override
    @Transactional
    public void toggleStatus(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Khuyến mãi!"));
        promotion.setActive(!promotion.isActive());
        promotionRepository.save(promotion);
    }

    // --- HÀM PHỤ TRỢ KIỂM TRA LOGIC VOUCHER ---
    private void validatePromotionLogic(PromotionRequest request) {
        // Check ngày giờ
        if (request.startDate().isAfter(request.endDate()) || request.startDate().isEqual(request.endDate())) {
            throw new IllegalArgumentException("Ngày giờ kết thúc phải sau ngày giờ bắt đầu!");
        }

        // Check mức giảm giá: Phải có % hoặc có tiền giảm, không được rỗng cả hai
        boolean hasPercent = request.discountPercent() != null && request.discountPercent() > 0;
        boolean hasAmount = request.discountAmount() != null && request.discountAmount().compareTo(BigDecimal.ZERO) > 0;

        if (!hasPercent && !hasAmount) {
            throw new IllegalArgumentException("Khuyến mãi phải có ít nhất phần trăm giảm giá hoặc số tiền giảm giá!");
        }
    }
}