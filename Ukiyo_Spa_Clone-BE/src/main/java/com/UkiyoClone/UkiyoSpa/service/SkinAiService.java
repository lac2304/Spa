package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.response.SkinAiResponse;
import org.springframework.web.multipart.MultipartFile;

public interface SkinAiService {
    SkinAiResponse analyzeSkin(MultipartFile file) throws Exception;
}