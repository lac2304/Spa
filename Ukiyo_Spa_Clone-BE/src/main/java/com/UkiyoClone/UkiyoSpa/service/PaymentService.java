package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.PaymentRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PaymentResponse;

public interface PaymentService {
    PageResponse<PaymentResponse> getAllPayments(int pageNo, int pageSize, String sortBy, String sortDir);
    PaymentResponse processPayment(PaymentRequest request);
    PaymentResponse getPaymentByBookingId(Long bookingId);
}