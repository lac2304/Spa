package com.UkiyoClone.UkiyoSpa.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import io.jsonwebtoken.ExpiredJwtException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice // Bắt mọi lỗi từ Controller
public class GlobalExceptionHandler {
    /**
     * Xử lý lỗi: Không tìm thấy tài nguyên (Lỗi 404)
     * Bất cứ khi nào dùng lệnh throw new ResourceNotFoundException(...), hàm này sẽ chạy.
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFoundException(ResourceNotFoundException ex, HttpServletRequest request){
        ErrorResponse errorResponse = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.NOT_FOUND.value(), // Bằng 404
                HttpStatus.NOT_FOUND.getReasonPhrase(), // Trả ra chữ "Not Found"
                ex.getMessage(),
                request.getRequestURI() // Tự động lấy đường dẫn khách hàng vừa gọi
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    /**
     * Xử lý lỗi: Hệ thống sập không rõ nguyên nhân (Lỗi 500)
     * Hàm này bắt TẤT CẢ các lỗi còn lại (NullPointerException, chia cho 0, đứt cáp DB...)
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGlobalException(Exception ex, HttpServletRequest request) {
        ErrorResponse errorResponse = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.INTERNAL_SERVER_ERROR.value(), // Bằng 500
                HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase(),
                // BẢO MẬT: Báo chung chung cho khách hàng, giấu nhẹm lỗi kỹ thuật (ex.getMessage()) vào file log!
                "Đã xảy ra lỗi hệ thống nội bộ. Lập trình viên đang xử lý!",
                request.getRequestURI()
        );
         System.out.println("Lỗi nghiêm trọng: " + ex.getMessage());

        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    /**
     * Xử lý lỗi: Trùng lặp dữ liệu (Lỗi 409 Conflict)
     * Dùng khi tạo mới hoặc cập nhật mà dữ liệu đã tồn tại (VD: Trùng tên danh mục, trùng email)
     */
    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateResourceException(DuplicateResourceException ex, HttpServletRequest request) {
        ErrorResponse errorResponse = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.CONFLICT.value(), // Trả về mã 409
                HttpStatus.CONFLICT.getReasonPhrase(), // chữ "Conflict"
                ex.getMessage(),
                request.getRequestURI()
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.CONFLICT);
    }

    /**
     * Xử lý lỗi: Sai tên đăng nhập hoặc mật khẩu lúc Login (Lỗi 401 Unauthorized)
     * Bất cứ khi nào AuthenticationManager soi pass bị sai, nó sẽ văng lỗi BadCredentialsException và chui vào đây.
     */
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleBadCredentialsException(BadCredentialsException ex, HttpServletRequest request) {
        ErrorResponse errorResponse = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.UNAUTHORIZED.value(), // Bằng 401 (Chưa xác thực)
                HttpStatus.UNAUTHORIZED.getReasonPhrase(), // Trả ra chữ "Unauthorized"
                "Sai tên đăng nhập hoặc mật khẩu. Vui lòng kiểm tra lại!", // Lời nhắn thân thiện gửi về Frontend
                request.getRequestURI()
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
    }

    /**
     * Xử lý lỗi: Dữ liệu đầu vào không hợp lệ (Validation DTO) - Lỗi 400 Bad Request
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();

        // Duyệt qua tất cả các trường bị lỗi và gom thông báo lại
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage(); // Lấy chữ trong biến 'message' của DTO
            errors.put(fieldName, errorMessage);
        });

        return new ResponseEntity<>(errors, HttpStatus.BAD_REQUEST);
    }

    /**
     * Xử lý lỗi: Thẻ Token đã hết hạn (Lỗi 401)
     */
    @ExceptionHandler(ExpiredJwtException.class)
    public ResponseEntity<ErrorResponse> handleExpiredJwtException(ExpiredJwtException ex, HttpServletRequest request) {
        ErrorResponse errorResponse = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.UNAUTHORIZED.value(), // Mã 401
                "Token Expired",
                "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
                request.getRequestURI()
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
    }

    // Bắt toàn bộ các lỗi IllegalArgumentException được ném ra từ Service
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleIllegalArgumentException(IllegalArgumentException ex) {
        Map<String, String> errorResponse = new HashMap<>();
        // Lấy cái message mà chúng ta đã truyền vào ("Mã giảm giá không tồn tại!")
        errorResponse.put("message", ex.getMessage());

        // Trả về HTTP Status 400 (Bad Request) thay vì 500
        return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
    }

    /**
     * Bắt lỗi khi cố gắng xóa một dữ liệu đang bị dính khóa ngoại (Foreign Key Constraint)
     * VD: Xóa ServiceOption đã được dùng trong BookingDetail
     */
    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDataIntegrityViolation(org.springframework.dao.DataIntegrityViolationException ex) {
        Map<String, String> error = new HashMap<>();
        error.put("message", "Không thể xóa gói dịch vụ này vì đã có khách hàng đặt lịch! Khuyên dùng: Đổi tên gói thêm chữ '(Ngưng phục vụ)'.");
        return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST); // Trả về 400
    }
}
