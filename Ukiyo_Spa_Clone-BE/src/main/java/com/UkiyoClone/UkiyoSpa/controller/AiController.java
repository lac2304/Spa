package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.response.SkinAiResponse;
import com.UkiyoClone.UkiyoSpa.service.SkinAiService; // Import Interface
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/ai")
@CrossOrigin("*")
public class AiController {

    @Autowired
    private SkinAiService skinAiService; // Spring sẽ tự động tiêm SkinAiServiceImpl vào đây

    @PostMapping("/predict")
    public ResponseEntity<?> predictSkin(@RequestParam("file") MultipartFile file) {
        try {
            SkinAiResponse result = skinAiService.analyzeSkin(file);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Lỗi: " + e.getMessage());
        }
    }
}