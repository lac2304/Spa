package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.BookingRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.CustomerBookingRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.CustomerPaymentRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.AvailableStaffTimeResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.BookingResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PaymentResponse;
import com.UkiyoClone.UkiyoSpa.model.BookingStatus;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.util.List;

public interface BookingService {
    BookingResponse createBookingForClient(String email, BookingRequest request);
    PageResponse<BookingResponse> getCustomerBookingHistory(String email, int pageNo, int pageSize);
    List<AvailableStaffTimeResponse> getAvailableStaffAndTimes(LocalDate date, Long serviceId, Long optionId);
    void createBookingForCustomer(String email, CustomerBookingRequest request);
    void processSimulatedPayment(CustomerPaymentRequest request);
    PageResponse<PaymentResponse> getCustomerPaymentHistory(String email, int pageNo, int pageSize);
    BookingResponse getBookingDetail(Long bookingId, String email);
    BookingResponse cancelBooking(Long bookingId, String email);

    PageResponse<BookingResponse> getAllBookings(int pageNo, int pageSize, String sortBy, String sortDir);
    BookingResponse getBookingById(Long id);
    BookingResponse createBooking(BookingRequest request);
    BookingResponse updateBooking(Long id, BookingRequest request);
    BookingResponse updateBookingStatus(Long id, BookingStatus status);
}