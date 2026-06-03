package com.UkiyoClone.UkiyoSpa.dto.response;

import lombok.Data;
import java.util.Map;

@Data
public class SkinAiResponse {
    private String status;
    private String prediction;
    private String confidence;
    private Map<String, String> details;
}