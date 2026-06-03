package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.PaymentRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PaymentResponse;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.PaymentMapper;
import com.UkiyoClone.UkiyoSpa.model.*;
import com.UkiyoClone.UkiyoSpa.repository.BookingRepository;
import com.UkiyoClone.UkiyoSpa.repository.PaymentRepository;
import com.UkiyoClone.UkiyoSpa.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<PaymentResponse> getAllPayments(int pageNo, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        Page<Payment> payments = paymentRepository.findAll(pageable);

        List<PaymentResponse> content = payments.getContent().stream()
                .map(PaymentMapper::toResponse)
                .toList();

        return new PageResponse<>(content, payments.getNumber(), payments.getSize(),
                payments.getTotalElements(), payments.getTotalPages(), payments.isLast());
    }

    @Override
    @Transactional
    public PaymentResponse processPayment(PaymentRequest request) {
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn!"));

        Payment payment = new Payment();
        payment.setBooking(booking);

        // Nếu không gửi số tiền, lấy giá từ Booking
        payment.setAmount(request.amount() != null ? request.amount() : booking.getTotalPrice());
        payment.setPaymentMethod(request.paymentMethod());
        payment.setTransactionId(request.transactionId());
        payment.setStatus(PaymentStatus.COMPLETED);

        // Chuyển Booking sang COMPLETED
        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);

        return PaymentMapper.toResponse(paymentRepository.save(payment));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentByBookingId(Long bookingId) {
        return paymentRepository.findByBookingId(bookingId)
                .map(PaymentMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Chưa có thông tin thanh toán cho lịch hẹn này!"));
    }
}