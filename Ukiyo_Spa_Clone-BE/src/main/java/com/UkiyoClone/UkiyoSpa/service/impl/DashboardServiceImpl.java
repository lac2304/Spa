package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.response.DashboardResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.TopServiceResponse;
import com.UkiyoClone.UkiyoSpa.model.BookingStatus;
import com.UkiyoClone.UkiyoSpa.model.Payment;
import com.UkiyoClone.UkiyoSpa.repository.BookingDetailRepository;
import com.UkiyoClone.UkiyoSpa.repository.BookingRepository;
import com.UkiyoClone.UkiyoSpa.repository.CustomerRepository;
import com.UkiyoClone.UkiyoSpa.repository.PaymentRepository;
import com.UkiyoClone.UkiyoSpa.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final BookingDetailRepository bookingDetailRepository;

    @Override
    public DashboardResponse getAdminDashboardStats(LocalDate startDate, LocalDate endDate) {

        // Xử lý ngày mặc định nếu Frontend không truyền
        if (startDate == null) startDate = LocalDate.now().withDayOfMonth(1); // Đầu tháng
        if (endDate == null) endDate = LocalDate.now(); // Hôm nay

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);

        // Tổng Doanh thu & Tổng Booking trong khoảng thời gian
        BigDecimal totalRevenue = paymentRepository.sumRevenueBetweenDates(startDateTime, endDateTime);
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        long totalBookings = bookingRepository.countBookingsBetweenDates(startDateTime, endDateTime);
        long totalCustomers = customerRepository.count();

        // Thống kê trạng thái
        List<Object[]> statusCounts = bookingRepository.countBookingsGroupedByStatus();
        Map<String, Long> bookingsByStatus = new HashMap<>();
        for (Object[] row : statusCounts) {
            bookingsByStatus.put(((BookingStatus) row[0]).name(), (Long) row[1]);
        }

        // Top 5 dịch vụ
        List<Object[]> topServiceData = bookingDetailRepository.findTopServices(PageRequest.of(0, 5));
        List<TopServiceResponse> topServices = topServiceData.stream()
                .map(row -> new TopServiceResponse((String) row[0], (Long) row[1]))
                .toList();

        // Xử lý dữ liệu vẽ biểu đồ Doanh thu theo từng ngày
        // Lấy tất cả Payment trong khoảng thời gian
        List<Payment> payments = paymentRepository.findByCreatedAtBetween(startDateTime, endDateTime);

        // Dùng Stream API để nhóm doanh thu theo từng ngày (Dùng TreeMap để tự động sắp xếp ngày tăng dần)
        Map<LocalDate, BigDecimal> dailyRevenueMap = payments.stream()
                .collect(Collectors.groupingBy(
                        payment -> payment.getCreatedAt().toLocalDate(),
                        TreeMap::new, // Sắp xếp tăng dần theo ngày
                        Collectors.mapping(Payment::getAmount, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
                ));

        // Convert Map thành List DTO cho Frontend
        List<DashboardResponse.DailyRevenue> chartData = dailyRevenueMap.entrySet().stream()
                .map(entry -> new DashboardResponse.DailyRevenue(entry.getKey(), entry.getValue()))
                .toList();

        return new DashboardResponse(
                totalRevenue, totalBookings, totalCustomers,
                bookingsByStatus, topServices, chartData
        );
    }
}