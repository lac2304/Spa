package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.request.CustomerPaymentRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.CustomerRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.BookingResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.CustomerResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PaymentResponse;
import com.UkiyoClone.UkiyoSpa.service.BookingService;
import com.UkiyoClone.UkiyoSpa.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/customer")
@RequiredArgsConstructor
public class ClientCustomerController {

    private final CustomerService customerService;
    private final BookingService bookingService;

    @GetMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerResponse> getMyProfile(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(customerService.getCustomerProfile(email));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody CustomerRequest request
    ) {
        String email = authentication.getName(); // Lấy email từ JWT
        return ResponseEntity.ok(customerService.updateCustomerProfile(email, request));
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<PageResponse<BookingResponse>> getMyHistory(
            Authentication authentication,
            @RequestParam(value = "pageNo", defaultValue = "0", required = false) int pageNo,
            @RequestParam(value = "pageSize", defaultValue = "10", required = false) int pageSize
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(bookingService.getCustomerBookingHistory(email, pageNo, pageSize));
    }

    @PostMapping("/bookings/pay")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<String> simulatePayment(@Valid @RequestBody CustomerPaymentRequest request) {
        bookingService.processSimulatedPayment(request);
        return ResponseEntity.ok("Thanh toán thành công! Cảm ơn bạn đã sử dụng dịch vụ.");
    }

    @GetMapping("/payments")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<PageResponse<PaymentResponse>> getMyPaymentHistory(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int pageNo,
            @RequestParam(defaultValue = "10") int pageSize
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(bookingService.getCustomerPaymentHistory(email, pageNo, pageSize));
    }

    // Xem chi tiết bill của một Booking
    @GetMapping("/bookings/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<BookingResponse> getBookingDetail(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(bookingService.getBookingDetail(id, email));
    }

    @PutMapping("/bookings/{id}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<BookingResponse> cancelMyBooking(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(bookingService.cancelBooking(id, email));
    }
}