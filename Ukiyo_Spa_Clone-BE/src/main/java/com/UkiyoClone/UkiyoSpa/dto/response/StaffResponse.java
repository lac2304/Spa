package com.UkiyoClone.UkiyoSpa.dto.response;
import java.util.List;

public record StaffResponse(
        Long id,
        String fullName,
        String phone,
        String specialty,
        String image,
        boolean isActive,
        List<StaffScheduleResponse> schedules,
        List<Long> serviceIds,
        List<String> serviceNames
) {
}