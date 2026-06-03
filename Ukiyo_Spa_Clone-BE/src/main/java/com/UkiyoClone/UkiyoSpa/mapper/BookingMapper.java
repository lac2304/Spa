package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.BookingDetailResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.BookingResponse;
import com.UkiyoClone.UkiyoSpa.model.Booking;
import com.UkiyoClone.UkiyoSpa.model.BookingDetail;

import java.util.stream.Collectors;

public class BookingMapper {
    public static BookingResponse toResponse(Booking booking) {
        if (booking == null) return null;

        String customerName = "Khách vãng lai";
        String customerEmail = null;
        String customerPhone = null; // Khởi tạo null cho khách vãng lai

        String promotionCode = (booking.getPromotion() != null) ? booking.getPromotion().getCode() : null;

        // Nếu là khách có tài khoản (Customer)
        if (booking.getCustomer() != null) {
            customerName = booking.getCustomer().getFirstName() + " " + booking.getCustomer().getLastName();
            customerEmail = booking.getCustomer().getEmail();
            customerPhone = booking.getCustomer().getPhone();
        }

        return new BookingResponse(
                booking.getId(),
                customerName,
                customerEmail,
                customerPhone,
                booking.getGuestName(),
                booking.getGuestPhone(),
                booking.getBookingDate(),
                booking.getTotalPrice(),
                booking.getDiscountApplied(),
                promotionCode,
                booking.getStatus(),
                booking.getNotes(),
                booking.getBookingDetails().stream()
                        .map(BookingMapper::toDetailResponse)
                        .collect(Collectors.toList())
        );
    }

    public static BookingDetailResponse toDetailResponse(BookingDetail detail) {
        return new BookingDetailResponse(
                detail.getId(),
                detail.getSpaService().getName(),
                detail.getServiceOption().getOptionName(),
                detail.getStaff() != null ? detail.getStaff().getFullName() : "Spa tự xếp",
                detail.getStartTime(),
                detail.getEndTime(),
                detail.getPrice()
        );
    }
}