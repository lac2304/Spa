// Định nghĩa trạng thái của Lịch hẹn
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED';

// ==========================================
// TYPES CHO RESPONSE (Dữ liệu nhận về từ Backend)
// Tương ứng với BookingDetailResponse.java
// ==========================================
export interface BookingDetail {
    id: number;
    serviceName: string;
    optionName: string;
    staffName: string | null;
    startTime: string; // Trả về định dạng 'HH:mm:ss'
    endTime: string;
    price: number;
}

// Tương ứng với BookingResponse.java
export interface Booking {
    id: number;
    customerName: string | null;
    customerEmail: string | null; // Thêm mới
    customerPhone: string | null; // Thêm mới
    guestName: string | null;
    guestPhone: string | null;
    bookingDate: string; // Trả về định dạng 'YYYY-MM-DD'
    totalPrice: number;
    discountApplied?: number;
    promotionCode?: string;
    status: BookingStatus;
    notes: string | null;
    details: BookingDetail[]; // Thay thế cho serviceId, staffId cũ
}

// ==========================================
// TYPES CHO REQUEST (Dữ liệu gửi lên Backend)
// Tương ứng với BookingDetailRequest.java
// ==========================================
export interface BookingDetailPayload {
    serviceId: number | string;
    optionId: number | string;
    staffId?: number | string | null; // Có thể null nếu khách không yêu cầu đích danh
    startTime: string; // Định dạng 'HH:mm'
}

// Tương ứng với BookingRequest.java
export interface BookingPayload {
    customerEmail?: string | null;
    guestName?: string;
    guestPhone?: string;
    bookingDate: string; // Định dạng 'YYYY-MM-DD'
    notes?: string;
    promotionCode?: string;
    details: BookingDetailPayload[]; // Bắt buộc phải có ít nhất 1 detail
}