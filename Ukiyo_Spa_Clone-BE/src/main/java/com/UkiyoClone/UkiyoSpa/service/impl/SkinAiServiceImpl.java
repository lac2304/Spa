package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.response.SkinAiResponse;
import com.UkiyoClone.UkiyoSpa.service.SkinAiService;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

@Service
public class SkinAiServiceImpl implements SkinAiService {

    @Override
    public SkinAiResponse analyzeSkin(MultipartFile file) throws Exception {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File ảnh không được để trống!");
        }

        RestTemplate restTemplate = new RestTemplate();
        String url = "http://localhost:8000/predict";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();

        // Cách đóng gói file an toàn nhất cho FastAPI
        ByteArrayResource resource = new ByteArrayResource(file.getBytes()) {
            @Override
            public String getFilename() {
                return file.getOriginalFilename();
            }
        };
        body.add("file", resource);

        HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            return restTemplate.postForObject(url, entity, SkinAiResponse.class);
        } catch (Exception e) {
            System.out.println("Lỗi kết nối Python: " + e.getMessage());
            throw new Exception("AI Service (Python) không phản hồi. Hãy kiểm tra lại!");
        }
    }
}