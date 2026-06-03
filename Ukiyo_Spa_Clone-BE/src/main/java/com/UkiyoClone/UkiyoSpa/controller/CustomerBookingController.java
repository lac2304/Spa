package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.request.CustomerBookingRequest;
import com.UkiyoClone.UkiyoSpa.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/customer/bookings")
@RequiredArgsConstructor
public class CustomerBookingController {

    private final BookingService bookingService;

    // API tạo lịch hẹn dành cho Customer (Khách đã đăng nhập)
    @PostMapping
    public ResponseEntity<String> createCustomerBooking(
            @Valid @RequestBody CustomerBookingRequest request,
            Principal principal // Spring Security tự động trích xuất user từ Token nhét vào đây
    ) {
        // Lấy định danh của khách (thường là email) từ Token
        String email = principal.getName();

        // Gọi Service xử lý logic
        bookingService.createBookingForCustomer(email, request);

        return ResponseEntity.ok("Đặt lịch thành công! Vui lòng chờ Spa xác nhận.");
    }
}