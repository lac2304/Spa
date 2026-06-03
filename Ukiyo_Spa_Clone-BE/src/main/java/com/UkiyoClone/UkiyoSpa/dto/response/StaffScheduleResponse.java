package com.UkiyoClone.UkiyoSpa.dto.response;
import java.time.LocalTime;

public record StaffScheduleResponse(
        Long id,
        String dayOfWeek,
        LocalTime startTime,
        LocalTime endTime
) {
}