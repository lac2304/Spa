package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.Booking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    /**
     * Kiểm tra xem nhân viên có bị trùng lịch trong một khoảng thời gian cụ thể hay không.
     * Logic: Trùng lịch xảy ra khi (Giờ bắt đầu MỚI < Giờ kết thúc CŨ) VÀ (Giờ kết thúc MỚI > Giờ bắt đầu CŨ)
     * Bỏ qua các lịch đã bị CANCELLED hoặc NO_SHOW.
     */
    @Query("SELECT CASE WHEN COUNT(bd) > 0 THEN TRUE ELSE FALSE END " +
            "FROM BookingDetail bd " +
            "JOIN bd.booking b " +
            "WHERE bd.staff.id = :staffId " +
            "AND b.bookingDate = :date " +
            "AND b.status NOT IN ('CANCELLED', 'NO_SHOW') " +
            "AND (bd.startTime < :newEnd AND bd.endTime > :newStart)")
    boolean existsOverlappingBooking(
            @Param("staffId") Long staffId,
            @Param("date") LocalDate date,
            @Param("newStart") LocalTime newStart,
            @Param("newEnd") LocalTime newEnd
    );

    Page<Booking> findAllByCustomerIdOrderByCreatedAtDesc(Long customerId, Pageable pageable);

    // Đếm số lượng Booking theo thời gian
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.createdAt >= :startDate AND b.createdAt <= :endDate")
    long countBookingsBetweenDates(
            @org.springframework.data.repository.query.Param("startDate") java.time.LocalDateTime startDate,
            @org.springframework.data.repository.query.Param("endDate") java.time.LocalDateTime endDate
    );

    // Gom nhóm đếm số lượng theo trạng thái
    @Query("SELECT b.status, COUNT(b) FROM Booking b GROUP BY b.status")
    java.util.List<Object[]> countBookingsGroupedByStatus();
}