package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.PromotionRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PromotionCheckResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PromotionResponse;

public interface PromotionService {
    PromotionCheckResponse checkPromotionCode(String code);

    PageResponse<PromotionResponse> getAllPromotions(int pageNo, int pageSize, String sortBy, String sortDir);
    PromotionResponse getPromotionById(Long id);
    PromotionResponse createPromotion(PromotionRequest request);
    PromotionResponse updatePromotion(Long id, PromotionRequest request);
    void toggleStatus(Long id);
}