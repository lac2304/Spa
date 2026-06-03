package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.response.SpaServiceDetailClientResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.SpaServiceListClientResponse;
import com.UkiyoClone.UkiyoSpa.service.SpaServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public/services")
@RequiredArgsConstructor
public class PublicSpaServiceController {

    private final SpaServiceService spaServiceService;

    // Lấy toàn bộ services
    @GetMapping
    public ResponseEntity<List<SpaServiceListClientResponse>> getAllServices() {
        return ResponseEntity.ok(spaServiceService.getAllActiveServices());
    }

    // Lấy chi tiết service
    @GetMapping("/{id}")
    public ResponseEntity<SpaServiceDetailClientResponse> getServiceById(@PathVariable Long id) {
        return ResponseEntity.ok(spaServiceService.getActiveServiceById(id));
    }
}