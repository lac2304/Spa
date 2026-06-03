package com.UkiyoClone.UkiyoSpa.dto.response;

import java.util.List;

public record AvailableStaffTimeResponse(
        Long staffId,
        String staffName,
        String staffImage, // Trả ảnh để Frontend hiển thị Avatar nhân viên
        String specialty,
        List<String> availableTimeSlots // Danh sách các khung giờ
) {}