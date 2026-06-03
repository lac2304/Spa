package com.UkiyoClone.UkiyoSpa.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "booking_details")
public class BookingDetail extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Liên kết ngược lại với bảng Booking cha
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    // Dịch vụ gì?
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    private SpaService spaService;

    // Gói nào? (VD: 60 phút hay 90 phút)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "option_id", nullable = false)
    private ServiceOption serviceOption;

    // AI LÀM? (Giải quyết bài toán 1 Booking nhiều nhân viên)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id")
    private Staff staff; // Vẫn cho phép null để Spa tự xếp

    // KHUNG GIỜ CỦA DỊCH VỤ NÀY (Giải quyết bài toán giờ giấc nối tiếp nhau)
    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    // Giá của riêng dịch vụ này tại thời điểm đặt
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
}