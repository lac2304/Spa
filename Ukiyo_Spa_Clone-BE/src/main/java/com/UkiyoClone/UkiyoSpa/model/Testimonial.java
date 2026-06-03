package com.UkiyoClone.UkiyoSpa.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@Entity
@Table(name = "testimonials")
public class Testimonial extends BaseEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Quan hệ Nhiều-đối-Một: 1 Khách hàng có thể có nhiều đánh giá.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    // Quan hệ Một-đối-Một: 1 Booking chỉ có 1 đánh giá.
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;

    @Column(length = 100)
    private String name; // Tên hiển thị (có thể khác tên user)

    @Column(columnDefinition = "TEXT")
    private String content; // Nội dung đánh giá

    @Column(nullable = false)
    private int rating; // Xếp hạng (ví dụ: 1-5 sao)

    @Column(name = "is_approved")
    private boolean isApproved; // Đã được duyệt?
}