package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.BookingDetailRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.BookingRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.CustomerBookingRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.CustomerPaymentRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.AvailableStaffTimeResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.BookingResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PaymentResponse;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.BookingMapper;
import com.UkiyoClone.UkiyoSpa.mapper.PaymentMapper;
import com.UkiyoClone.UkiyoSpa.model.*;
import com.UkiyoClone.UkiyoSpa.repository.*;
import com.UkiyoClone.UkiyoSpa.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final SpaServiceRepository spaServiceRepository;
    private final ServiceOptionRepository serviceOptionRepository;
    private final StaffRepository staffRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final PromotionRepository promotionRepository;
    private final PaymentRepository paymentRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<PaymentResponse> getCustomerPaymentHistory(String email, int pageNo, int pageSize) {
        // Sắp xếp theo ngày thanh toán mới nhất
        Pageable pageable = PageRequest.of(pageNo, pageSize, Sort.by("createdAt").descending());

        // Truy vấn từ PaymentRepository (Sử dụng Query đã viết ở bước trước)
        Page<Payment> paymentPage = paymentRepository.findByCustomerEmail(email, pageable);

        List<PaymentResponse> content = paymentPage.getContent().stream()
                .map(PaymentMapper::toResponse)
                .toList();

        return new PageResponse<>(
                content,
                paymentPage.getNumber(),
                paymentPage.getSize(),
                paymentPage.getTotalElements(),
                paymentPage.getTotalPages(),
                paymentPage.isLast()
        );
    }

    // Xem chi tiết 1 Booking bất kỳ của khách hàng
    @Override
    @Transactional(readOnly = true)
    public BookingResponse getBookingDetail(Long bookingId, String email) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn ID: " + bookingId));

        // Kiểm tra bảo mật: Khách chỉ được xem bill của chính mình
        if (booking.getCustomer() == null || !booking.getCustomer().getEmail().equals(email)) {
            throw new org.springframework.security.access.AccessDeniedException("Bạn không có quyền xem thông tin này!");
        }

        // Trả về DTO BookingResponse đầy đủ (có promotion và chi tiết dịch vụ)
        return BookingMapper.toResponse(booking);
    }


    @Override
    @Transactional
    public void createBookingForCustomer(String email, CustomerBookingRequest request) {
        // Tìm khách hàng bằng email
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với email: " + email));

        // Khởi tạo Booking và gán thông tin cơ bản
        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setGuestName(customer.getFirstName() + " " + customer.getLastName());
        booking.setGuestPhone(customer.getPhone());
        booking.setBookingDate(request.bookingDate());
        booking.setNotes(request.notes());
        booking.setStatus(BookingStatus.PENDING); // Dùng Enum chuẩn của bạn

        // Biến tạm để cộng dồn tiền gốc
        BigDecimal totalServicePrice = BigDecimal.ZERO;

        // List lưu chi tiết dịch vụ
        List<BookingDetail> details = new ArrayList<>();

        // Xử lý danh sách dịch vụ
        for (BookingDetailRequest detailReq : request.details()) {
            SpaService service = spaServiceRepository.findById(detailReq.serviceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ ID: " + detailReq.serviceId()));

            ServiceOption option = serviceOptionRepository.findById(detailReq.optionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy gói dịch vụ ID: " + detailReq.optionId()));

            if (!option.getService().getId().equals(service.getId())) {
                throw new IllegalArgumentException("Dịch vụ và gói dịch vụ không khớp nhau!");
            }

            BookingDetail detail = new BookingDetail();
            detail.setBooking(booking);
            detail.setSpaService(service);
            detail.setServiceOption(option);
            detail.setStartTime(detailReq.startTime());
            detail.setEndTime(detailReq.startTime().plusMinutes(option.getDurationMinutes()));
            detail.setPrice(option.getPrice());

            if (detailReq.staffId() != null) {
                Staff staff = staffRepository.findById(detailReq.staffId())
                        .orElseThrow(() -> new ResourceNotFoundException("Nhân viên không tồn tại!"));
                detail.setStaff(staff);
            }

            details.add(detail);

            // Cộng dồn tiền gốc vào biến tạm
            totalServicePrice = totalServicePrice.add(option.getPrice());
        }

        // Gán mảng details vào booking
        booking.setBookingDetails(details);

        // Xử lý khuyến mãi từ biến tạm
        BigDecimal discountApplied = BigDecimal.ZERO;

        if (request.promotionCode() != null && !request.promotionCode().isBlank()) {
            Promotion promotion = promotionRepository.findByCode(request.promotionCode())
                    .orElseThrow(() -> new IllegalArgumentException("Mã giảm giá không hợp lệ!"));

            validatePromotion(promotion);

            // Xử lý trừ tiền (Check > 0 để tránh trường hợp DB lưu 0.0)
            if (promotion.getDiscountAmount() != null && promotion.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
                discountApplied = promotion.getDiscountAmount();
            } else if (promotion.getDiscountPercent() != null && promotion.getDiscountPercent() > 0) {
                discountApplied = totalServicePrice.multiply(BigDecimal.valueOf(promotion.getDiscountPercent()))
                        .divide(BigDecimal.valueOf(100));
            }
            booking.setPromotion(promotion);
        }

        // Tính giá cuối cùng và gán vào Entity
        booking.setDiscountApplied(discountApplied);

        BigDecimal finalPrice = totalServicePrice.subtract(discountApplied);
        // Đảm bảo tổng bill không bị âm
        booking.setTotalPrice(finalPrice.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : finalPrice);

        // Lưu xuống Database
        bookingRepository.save(booking);
    }

    private void validatePromotion(Promotion promotion) {
        LocalDateTime now = LocalDateTime.now();
        if (!promotion.isActive()) throw new IllegalArgumentException("Mã giảm giá đã bị khóa!");
        if (now.isBefore(promotion.getStartDate())) throw new IllegalArgumentException("Mã chưa đến ngày áp dụng!");
        if (now.isAfter(promotion.getEndDate())) throw new IllegalArgumentException("Mã đã hết hạn sử dụng!");
    }

    @Override
    @Transactional
    public BookingResponse createBookingForClient(String email, BookingRequest request) {
        // Tự động lấy Customer từ Email trong Token
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông tin khách hàng!"));

        // Khởi tạo Booking
        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setBookingDate(request.bookingDate());
        booking.setNotes(request.notes());
        booking.setStatus(BookingStatus.PENDING); // Đơn mới luôn là PENDING

        // Xử lý danh sách dịch vụ (Master-Detail)
        BigDecimal total = BigDecimal.ZERO;
        for (BookingDetailRequest detailReq : request.details()) {
            // Tái sử dụng hàm tạo detail đã viết ở phần Admin
            BookingDetail detail = createDetailFromRequest(booking, detailReq);
            total = total.add(detail.getPrice());
            booking.getBookingDetails().add(detail);
        }

        booking.setTotalPrice(total);

        // Lưu và trả về
        return BookingMapper.toResponse(bookingRepository.save(booking));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<BookingResponse> getCustomerBookingHistory(String email, int pageNo, int pageSize) {
        // Lấy khách hàng từ Email trong Token
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng!"));

        // Phân trang và tìm kiếm
        Pageable pageable = PageRequest.of(pageNo, pageSize);
        Page<Booking> bookings = bookingRepository.findAllByCustomerIdOrderByCreatedAtDesc(customer.getId(), pageable);

        // Map sang Response (Bao gồm cả List<BookingDetail> bên trong nhờ Mapper đã viết)
        List<BookingResponse> content = bookings.getContent().stream()
                .map(BookingMapper::toResponse)
                .toList();

        return new PageResponse<>(content, bookings.getNumber(), bookings.getSize(),
                bookings.getTotalElements(), bookings.getTotalPages(), bookings.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AvailableStaffTimeResponse> getAvailableStaffAndTimes(LocalDate date, Long serviceId, Long optionId) {

        // Lấy thời lượng gói dịch vụ
        ServiceOption option = serviceOptionRepository.findById(optionId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Option dịch vụ!"));
        int durationMinutes = option.getDurationMinutes();

        DayOfWeek dayOfWeek = date.getDayOfWeek();
        List<Staff> staffs = staffRepository.findActiveStaffByServiceId(serviceId);
        List<AvailableStaffTimeResponse> responses = new ArrayList<>();

        for (Staff staff : staffs) {
            // Lấy TẤT CẢ các ca làm việc của nhân viên trong ngày đó (Ví dụ: Ca sáng, Ca chiều)
            List<StaffSchedule> dailySchedules = staff.getSchedules().stream()
                    .filter(s -> s.getDayOfWeek() == dayOfWeek)
                    .toList();

            if (dailySchedules.isEmpty()) continue; // Không có ca nào -> bỏ qua nhân viên này

            // Lấy lịch đã được đặt của nhân viên này trong ngày
            List<BookingDetail> existingBookings = bookingDetailRepository.findBookingsByStaffAndDate(staff.getId(), date);

            List<String> availableSlots = new ArrayList<>();

            // Duyệt qua TỪNG CA LÀM VIỆC (Ví dụ: Chạy ca 7h-11h xong rồi chạy tiếp ca 13h-19h)
            for (StaffSchedule schedule : dailySchedules) {
                LocalTime currentSlot = schedule.getStartTime();
                LocalTime workEnd = schedule.getEndTime();

                // Kiểm tra xem khung giờ + thời lượng dịch vụ có vượt quá giờ kết thúc ca không
                while (currentSlot.plusMinutes(durationMinutes).isBefore(workEnd) || currentSlot.plusMinutes(durationMinutes).equals(workEnd)) {
                    LocalTime slotEnd = currentSlot.plusMinutes(durationMinutes);
                    boolean isOverlap = false;

                    // Kiểm tra xem khung giờ này có bị trùng với lịch đã đặt không
                    for (BookingDetail booking : existingBookings) {
                        if (currentSlot.isBefore(booking.getEndTime()) && slotEnd.isAfter(booking.getStartTime())) {
                            isOverlap = true;
                            break;
                        }
                    }

                    if (!isOverlap) {
                        // Bỏ qua những giờ trong quá khứ nếu chọn ngày hôm nay
                        if (date.isEqual(LocalDate.now()) && currentSlot.isBefore(LocalTime.now())) {
                            // Không add vào list
                        } else {
                            // Chuyển LocalTime thành String (VD: "09:00") để Frontend dễ dùng
                            availableSlots.add(currentSlot.toString().substring(0, 5));
                        }
                    }

                    // Nhảy đến khung giờ tiếp theo (cách nhau 30 phút)
                    currentSlot = currentSlot.plusMinutes(30);
                }
            }

            // Nếu nhân viên có ít nhất 1 slot trống (tổng hợp từ tất cả các ca), đưa vào response
            if (!availableSlots.isEmpty()) {
                responses.add(new AvailableStaffTimeResponse(
                        staff.getId(),
                        staff.getFullName(),
                        staff.getImage(),
                        staff.getSpecialty(),
                        availableSlots)
                );
            }
        }
        return responses;
    }

    @Override
    @Transactional
    public void processSimulatedPayment(CustomerPaymentRequest request) {
        // Tìm Booking
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn!"));

        // Chỉ cho thanh toán nếu Admin đã xác nhận
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new IllegalArgumentException("Lịch hẹn phải được Admin xác nhận (CONFIRMED) trước khi thanh toán!");
        }

        // Tạo record Payment
        Payment payment = new Payment();
        payment.setBooking(booking);
        // Tự động lấy số tiền từ Booking, bỏ qua mọi rủi ro hack giá
        payment.setAmount(booking.getTotalPrice());

        // Dùng Enum PaymentMethod truyền từ Request
        payment.setPaymentMethod(request.paymentMethod());
        payment.setCreatedAt(LocalDateTime.now());

        // Nếu Entity Payment của bạn có trường status, có thể set luôn là SUCCESS ở đây
        // payment.setStatus("SUCCESS");

        paymentRepository.save(payment);

        // Đổi trạng thái Booking thành COMPLETED
        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);
    }

    @Override
    @Transactional
    public BookingResponse cancelBooking(Long bookingId, String email) {
        // Tìm lịch hẹn trong DB
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn ID: " + bookingId));

        // Kiểm tra xem lịch hẹn này có đúng là của người đang đăng nhập không
        if (booking.getCustomer() == null || !booking.getCustomer().getEmail().equals(email)) {
            throw new org.springframework.security.access.AccessDeniedException("Bạn không có quyền thực hiện thao tác này!");
        }

        // Nghiệp vụ: Chỉ cho phép hủy nếu chưa hoàn thành
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new IllegalArgumentException("Không thể hủy lịch hẹn đã hoàn thành!");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new IllegalArgumentException("Lịch hẹn này đã được hủy trước đó!");
        }

        // Đổi trạng thái thành CANCELLED và lưu lại
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        // Trả về DTO để Frontend cập nhật lại giao diện ngay lập tức
        return BookingMapper.toResponse(booking);
    }

    // ADMIN

    @Override
    @Transactional(readOnly = true)
    public PageResponse<BookingResponse> getAllBookings(int pageNo, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        Page<Booking> bookings = bookingRepository.findAll(pageable);
        List<BookingResponse> content = bookings.getContent().stream()
                .map(BookingMapper::toResponse)
                .toList();

        return new PageResponse<>(content, bookings.getNumber(), bookings.getSize(),
                bookings.getTotalElements(), bookings.getTotalPages(), bookings.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id) {
        return bookingRepository.findById(id)
                .map(BookingMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Lịch đặt với ID: " + id));
    }

    @Override
    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        Booking booking = new Booking();

        // Tự động tìm Customer bằng Email
        if (request.customerEmail() != null && !request.customerEmail().isBlank()) {
            Customer customer = customerRepository.findByEmail(request.customerEmail())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với email: " + request.customerEmail()));
            booking.setCustomer(customer);
        }

        booking.setGuestName(request.guestName());
        booking.setGuestPhone(request.guestPhone());
        booking.setBookingDate(request.bookingDate());
        booking.setNotes(request.notes());
        booking.setStatus(BookingStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;
        for (BookingDetailRequest detailReq : request.details()) {
            BookingDetail detail = createDetailFromRequest(booking, detailReq);
            total = total.add(detail.getPrice());
            booking.getBookingDetails().add(detail);
        }

        booking.setTotalPrice(total);
        return BookingMapper.toResponse(bookingRepository.save(booking));
    }

    @Override
    @Transactional
    public BookingResponse updateBooking(Long id, BookingRequest request) {
        // Tìm Booking cha
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn!"));

        // Cập nhật thông tin chung (Ngày, Ghi chú, Thông tin khách vãng lai)
        booking.setBookingDate(request.bookingDate());
        booking.setGuestName(request.guestName());
        booking.setGuestPhone(request.guestPhone());
        booking.setNotes(request.notes());

        // Xử lý danh sách Details
        // Xóa sạch chi tiết cũ (OrphanRemoval sẽ tự động xóa trong DB)
        booking.getBookingDetails().clear();

        BigDecimal newTotal = BigDecimal.ZERO;

        for (BookingDetailRequest detailReq : request.details()) {
            BookingDetail detail = new BookingDetail();

            // Load lại các Entity liên quan
            SpaService service = spaServiceRepository.findById(detailReq.serviceId()).orElseThrow();
            ServiceOption option = serviceOptionRepository.findById(detailReq.optionId()).orElseThrow();

            detail.setBooking(booking);
            detail.setSpaService(service);
            detail.setServiceOption(option);
            detail.setStartTime(detailReq.startTime());
            detail.setEndTime(detailReq.startTime().plusMinutes(option.getDurationMinutes()));
            detail.setPrice(option.getPrice());

            // GÁN NHÂN VIÊN Ở ĐÂY (Đây là mục tiêu chính của Admin)
            if (detailReq.staffId() != null) {
                Staff staff = staffRepository.findById(detailReq.staffId()).orElseThrow();
                detail.setStaff(staff);
            }

            newTotal = newTotal.add(detail.getPrice());
            booking.getBookingDetails().add(detail);
        }

        booking.setTotalPrice(newTotal);
        return BookingMapper.toResponse(bookingRepository.save(booking));
    }

    private BookingDetail createDetailFromRequest(Booking booking, BookingDetailRequest req) {
        SpaService service = spaServiceRepository.findById(req.serviceId()).orElseThrow();
        ServiceOption option = serviceOptionRepository.findById(req.optionId()).orElseThrow();

        BookingDetail detail = new BookingDetail();
        detail.setBooking(booking);
        detail.setSpaService(service);
        detail.setServiceOption(option);
        detail.setStartTime(req.startTime());
        detail.setEndTime(req.startTime().plusMinutes(option.getDurationMinutes()));
        detail.setPrice(option.getPrice());

        if (req.staffId() != null) {
            Staff staff = staffRepository.findById(req.staffId()).orElseThrow();
            detail.setStaff(staff);
        }
        return detail;
    }

    @Override
    @Transactional
    public BookingResponse updateBookingStatus(Long id, BookingStatus newStatus) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Lịch đặt!"));

        booking.setStatus(newStatus);

        return BookingMapper.toResponse(bookingRepository.save(booking));
    }
}