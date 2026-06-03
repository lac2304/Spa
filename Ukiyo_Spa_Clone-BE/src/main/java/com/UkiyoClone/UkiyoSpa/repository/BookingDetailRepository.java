package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.BookingDetail;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingDetailRepository extends JpaRepository<BookingDetail, Long> {

    // Lấy tất cả các chi tiết lịch hẹn của 1 nhân viên trong 1 ngày cụ thể (Bỏ qua các lịch đã HỦY)
    @Query("SELECT bd FROM BookingDetail bd WHERE bd.staff.id = :staffId AND bd.booking.bookingDate = :date AND bd.booking.status != 'CANCELLED'")
    List<BookingDetail> findBookingsByStaffAndDate(@Param("staffId") Long staffId, @Param("date") LocalDate date);

    @Query("SELECT d.spaService.name, COUNT(d) as total FROM BookingDetail d GROUP BY d.spaService.name ORDER BY total DESC")
    List<Object[]> findTopServices(Pageable pageable);
}