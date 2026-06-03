package com.UkiyoClone.UkiyoSpa.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@Entity
@Table(name = "payments")
public class Payment extends BaseEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Quan hệ Một-đối-Một: Mỗi thanh toán chỉ thuộc về 1 Booking.
     * (Hoặc có thể là Nhiều-đối-Một nếu 1 booking có nhiều lần thanh toán)
     * Tôi sẽ giả định là Một-đối-Một (1 Booking - 1 Payment)
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false) // Khóa ngoại
    private Booking booking;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount; // Số tiền

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false, length = 20)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private PaymentStatus status;

    @Column(name = "transaction_id") // Mã giao dịch
    private String transactionId;
}
