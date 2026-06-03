package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.StaffResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.StaffScheduleResponse;
import com.UkiyoClone.UkiyoSpa.model.Staff;
import com.UkiyoClone.UkiyoSpa.model.StaffSchedule;

import java.util.List;
import java.util.stream.Collectors;

public class StaffMapper {

    public static StaffScheduleResponse toScheduleResponse(StaffSchedule schedule) {
        if (schedule == null) return null;
        return new StaffScheduleResponse(
                schedule.getId(),
                schedule.getDayOfWeek().name(),
                schedule.getStartTime(),
                schedule.getEndTime()
        );
    }

    public static StaffResponse toResponse(Staff staff) {
        if (staff == null) return null;

        List<Long> serviceIds = staff.getServiceAssignments().stream()
                .map(assignment -> assignment.getSpaService().getId())
                .toList();

        // Lấy ra danh sách TÊN các dịch vụ để hiển thị lên UI
        List<String> serviceNames = staff.getServiceAssignments().stream()
                .map(assignment -> assignment.getSpaService().getName())
                .toList();

        return new StaffResponse(
                staff.getId(),
                staff.getFullName(),
                staff.getPhone(),
                staff.getSpecialty(),
                staff.getImage(),
                staff.isActive(),
                staff.getSchedules() != null ? staff.getSchedules().stream()
                        .map(StaffMapper::toScheduleResponse)
                        .collect(Collectors.toList()) : null,
                serviceIds,  // Đưa mảng ID vào Response
                serviceNames
        );
    }
}