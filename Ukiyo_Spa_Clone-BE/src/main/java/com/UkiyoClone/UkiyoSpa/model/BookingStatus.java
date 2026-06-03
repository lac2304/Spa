package com.UkiyoClone.UkiyoSpa.model;

public enum BookingStatus {
    PENDING,     // Đang chờ xác nhận
    CONFIRMED,   // Đã xác nhận (Spa đã gọi điện/xếp lịch)
    COMPLETED,   // Đã hoàn thành (Khách đã làm xong và thanh toán)
    CANCELLED,   // Bị hủy
    NO_SHOW      // Khách đã đặt nhưng đến giờ không xuất hiện
}