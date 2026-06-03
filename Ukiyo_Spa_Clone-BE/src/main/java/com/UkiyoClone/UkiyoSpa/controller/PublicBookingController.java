package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.response.AvailableStaffTimeResponse;// Hoặc service bạn chứa hàm trên
import com.UkiyoClone.UkiyoSpa.dto.response.CategoryClientResponse;
import com.UkiyoClone.UkiyoSpa.service.BookingService;
import com.UkiyoClone.UkiyoSpa.service.ServiceCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/public/bookings")
@RequiredArgsConstructor
public class PublicBookingController {

    private final ServiceCategoryService categoryService;
    private final BookingService bookingService;

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryClientResponse>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllActiveCategories());
    }

    @GetMapping("/available-times")
    public ResponseEntity<List<AvailableStaffTimeResponse>> getAvailableTimes(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam Long serviceId,
            @RequestParam Long optionId
    ) {
        return ResponseEntity.ok(bookingService.getAvailableStaffAndTimes(date, serviceId, optionId));
    }
}