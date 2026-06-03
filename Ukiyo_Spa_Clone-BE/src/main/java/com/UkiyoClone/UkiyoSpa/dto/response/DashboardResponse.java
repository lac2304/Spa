package com.UkiyoClone.UkiyoSpa.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record DashboardResponse(
        BigDecimal totalRevenue,       // Tổng doanh thu trong khoảng thời gian chọn
        long totalBookings,            // Tổng số đơn trong khoảng thời gian chọn
        long totalCustomers,           // Tổng số khách hệ thống
        Map<String, Long> bookingsByStatus,
        List<TopServiceResponse> topServices,

        List<DailyRevenue> chartData
) {
    // Record con chứa dữ liệu của từng ngày
    public record DailyRevenue(LocalDate date, BigDecimal revenue) {}
}