import axiosClient from './axiosClient';
import type { Category, Service, Customer } from '../types';

export interface UpdateProfileRequest {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    image: string;
    password?: string;
}

export interface ClientBookingPayload {
    bookingDate: string;
    notes: string;
    details: {
        serviceId: number;
        optionId: number;
        staffId: number | null;
        startTime: string;
    }[];
}

export interface CustomerPaymentPayload {
    bookingId: number;
    paymentMethod: 'CASH' | 'CREDIT_CARD' | 'BANK_TRANSFER'; // Bạn có thể tùy chỉnh theo Enum của backend
}


// Gọi API lấy thông tin Profile
export const getProfileApi = async (): Promise<Customer> => {
    const response = await axiosClient.get<Customer>('/customer/profile');
    return response.data;
};

// Gọi API cập nhật Profile
export const updateProfileApi = async (data: UpdateProfileRequest): Promise<Customer> => {
    const response = await axiosClient.put<Customer>('/customer/profile', data);
    return response.data;
};

// Gọi API lấy lịch sử đặt lịch
export const getMyHistoryApi = async (pageNo: number = 0, pageSize: number = 10): Promise<any> => {
    const response = await axiosClient.get('/customer/history', {
        params: { pageNo, pageSize }
    });
    return response.data;
};

// Thêm hàm gọi API mô phỏng thanh toán
export const simulatePaymentApi = async (data: CustomerPaymentPayload): Promise<string> => {
    const response = await axiosClient.post('/customer/bookings/pay', data);
    return response.data;
};

// Lấy lịch sử thanh toán của khách hàng
export const getMyPaymentHistoryApi = async (pageNo: number = 0, pageSize: number = 10): Promise<any> => {
    const response = await axiosClient.get('/customer/payments', {
        params: { pageNo, pageSize }
    });
    return response.data;
};

// Hủy lịch hẹn
export const cancelBookingApi = async (bookingId: number) => {
    const response = await axiosClient.put(`customer/bookings/${bookingId}/cancel`);
    return response.data;
};

// ==========================================
// API PUBLIC DÀNH CHO CLIENT KHÔNG CẦN TOKEN
// ==========================================

// Lấy toàn bộ danh mục
export const fetchCategoriesApi = async (): Promise<Category[]> => {
    const response = await axiosClient.get<Category[]>('/public/categories');
    return response.data;
};

// Lấy toàn bộ dịch vụ thuộc danh mục
export const fetchServicesByCategoryId = async (categoryId: number): Promise<Service[]> => {
    const response = await axiosClient.get<Service[]>(`/public/categories/${categoryId}`);
    console.log(response)
    return response.data;
};

// Lấy chi tiết 1 dịch vụ (API trả về 1 object Service đầy đủ gallery, options...)
export const fetchServiceById = async (serviceId: number): Promise<Service> => {
    const response = await axiosClient.get<Service>(`/public/services/${serviceId}`);
    return response.data;
};

export const createClientBookingApi = async (data: ClientBookingPayload): Promise<any> => {
    const response = await axiosClient.post('/customer/bookings', data);
    return response.data;
};

// ==========================================
// API DÀNH RIÊNG CHO LUỒNG ĐẶT LỊCH (BOOKING)
// ==========================================

export interface AvailableStaffTimeResponse {
    staffId: number;
    staffName: string;
    staffImage: string;
    specialty?: string;
    availableTimeSlots: string[];
}

export const fetchBookingCategoriesApi = async (): Promise<Category[]> => {
    const response = await axiosClient.get<Category[]>('/public/bookings/categories');
    return response.data;
};

export const fetchAvailableTimesApi = async (date: string, serviceId: number, optionId: number): Promise<AvailableStaffTimeResponse[]> => {
    const response = await axiosClient.get<AvailableStaffTimeResponse[]>('/public/bookings/available-times', {
        params: { date, serviceId, optionId }
    });
    return response.data;
};

// CHECK PROMOTION

export interface PromotionCheckResponse {
    code: string;
    discountPercent: number;
    discountAmount: number;
    message: string;
}

export interface CustomerBookingPayload {
    bookingDate: string;
    notes?: string;
    promotionCode?: string;
    details: {
        serviceId: number;
        optionId: number;
        staffId: number | null;
        startTime: string;
    }[];
}

export const createCustomerBookingApi = async (data: CustomerBookingPayload): Promise<any> => {
    // Gọi thẳng vào endpoint yêu cầu token
    const response = await axiosClient.post('/customer/bookings', data);
    return response.data;
};

// Thêm hàm gọi API check mã giảm giá (Kéo xuống dưới cùng)
export const checkPromotionApi = async (code: string): Promise<PromotionCheckResponse> => {
    const response = await axiosClient.get<PromotionCheckResponse>('/public/promotions/check', {
        params: { code }
    });
    return response.data;
};