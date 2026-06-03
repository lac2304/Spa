//package com.UkiyoClone.UkiyoSpa.repository;
//
//import com.UkiyoClone.UkiyoSpa.model.Testimonial;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.stereotype.Repository;
//
//import java.util.List;
//import java.util.Optional;
//
//@Repository
//public interface TestimonialRepository extends JpaRepository<Testimonial, Long> {
//
//    // Tìm tất cả đánh giá đã được duyệt
//    List<Testimonial> findByIsApproved(boolean isApproved);
//
//    // Tìm đánh giá theo user
//    List<Testimonial> findByUserId(Long userId);
//
//    // Tìm đánh giá theo booking
//    Optional<Testimonial> findByBookingId(Long bookingId);
//}
