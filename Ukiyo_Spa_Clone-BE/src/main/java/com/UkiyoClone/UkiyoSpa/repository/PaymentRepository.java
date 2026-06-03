package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.Payment;
import com.UkiyoClone.UkiyoSpa.model.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    // Tìm thanh toán theo ID của Booking
    Optional<Payment> findByBookingId(Long bookingId);

    // Tìm thanh toán theo trạng thái
    List<Payment> findByStatus(PaymentStatus status);

    // Tìm thanh toán theo mã giao dịch
    Optional<Payment> findByTransactionId(String transactionId);

    @Query("SELECT p FROM Payment p WHERE p.booking.customer.email = :email")
    Page<Payment> findByCustomerEmail(@Param("email") String email, Pageable pageable);

    // Tính tổng tiền theo khoảng thời gian
    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.createdAt >= :startDate AND p.createdAt <= :endDate")
    java.math.BigDecimal sumRevenueBetweenDates(
            @org.springframework.data.repository.query.Param("startDate") java.time.LocalDateTime startDate,
            @org.springframework.data.repository.query.Param("endDate") java.time.LocalDateTime endDate
    );

    // Lấy data để vẽ biểu đồ
    List<Payment> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
}
