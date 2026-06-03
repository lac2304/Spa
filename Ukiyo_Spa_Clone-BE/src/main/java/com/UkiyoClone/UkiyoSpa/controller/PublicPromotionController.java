package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.response.PromotionCheckResponse;
import com.UkiyoClone.UkiyoSpa.service.PromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/promotions")
@RequiredArgsConstructor
public class PublicPromotionController {

    private final PromotionService promotionService;

    // API: GET /api/v1/public/promotions/check?code=SUMMER20
    @GetMapping("/check")
    public ResponseEntity<PromotionCheckResponse> checkPromotion(@RequestParam String code) {
        return ResponseEntity.ok(promotionService.checkPromotionCode(code));
    }
}