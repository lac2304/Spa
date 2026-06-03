import axiosClient from './axiosClient';
import type {
    PageResponse,
    Service,
    Category,
    Role,
    Permission,
    Employee,
    Customer,
    Staff,
    Promotion,
    Booking,
    BookingStatus,
    Payment,
    BookingPayload,
    PromotionPayload,
    PaymentPayload
} from '../types';

// ==========================================
// API QUẢN LÝ DỊCH VỤ (SERVICES)
// ==========================================
export const fetchAdminServices = async (page: number = 0, size: number = 5): Promise<PageResponse<Service>> => {
    const response = await axiosClient.get<PageResponse<Service>>(`/admin/services`, {
        params: { pageNo: page, pageSize: size, sortBy: 'createdAt', sortDir: 'desc' }
    });
    return response.data;
};

export const createAdminService = async (data: Partial<Service>): Promise<Service> => {
    const response = await axiosClient.post<Service>('/admin/services', data);
    return response.data;
};

export const updateAdminService = async ({ id, data }: { id: number, data: Partial<Service> }): Promise<Service> => {
    const response = await axiosClient.put<Service>(`/admin/services/${id}`, data);
    return response.data;
};

export const toggleAdminServiceStatus = async (id: number): Promise<string> => {
    const response = await axiosClient.patch<string>(`/admin/services/${id}/toggle-status`);
    return response.data;
};

export const addServiceGalleryImages = async (serviceId: number, data: any[]) => {
    const response = await axiosClient.post(`/admin/services/${serviceId}/gallery`, data);
    return response.data;
};

export const deleteServiceGalleryImage = async (imageId: number) => {
    const response = await axiosClient.delete(`/admin/services/gallery/${imageId}`);
    return response.data;
};

export const updateServiceGalleryImage = async (imageId: number, data: { altText: string, orderIndex: number }) => {
    const response = await axiosClient.put(`/admin/services/gallery/${imageId}`, data);
    return response.data;
};

// ==========================================
// API QUẢN LÝ DANH MỤC (CATEGORIES)
// ==========================================
export const fetchAdminCategories = async (pageNo = 0, pageSize = 5) => {
    const response = await axiosClient.get(`/admin/categories?pageNo=${pageNo}&pageSize=${pageSize}`);
    return response.data;
};

export const createAdminCategory = async (data: Category) => {
    const response = await axiosClient.post('/admin/categories', data);
    return response.data;
};

export const updateAdminCategory = async ({ id, data }: { id: number, data: Category }) => {
    const response = await axiosClient.put(`/admin/categories/${id}`, data);
    return response.data;
};

export const toggleAdminCategoryStatus = async (id: number) => {
    const response = await axiosClient.patch(`/admin/categories/${id}/toggle-status`);
    return response.data;
};

// ==========================================
// API QUẢN LÝ VAI TRÒ (ROLES & PERMISSIONS)
// ==========================================
export const fetchAdminPermissions = async (): Promise<Permission[]> => {
    const response = await axiosClient.get<Permission[]>('/admin/roles/permissions');
    return response.data;
};

export const fetchAdminRoles = async (page: number = 0, size: number = 5): Promise<PageResponse<Role>> => {
    const response = await axiosClient.get<PageResponse<Role>>('/admin/roles', {
        params: { pageNo: page, pageSize: size, sortBy: 'id', sortDir: 'asc' }
    });
    return response.data;
};

export const createAdminRole = async (data: { name: string, description: string, permissionIds: number[] }): Promise<Role> => {
    const response = await axiosClient.post<Role>('/admin/roles', data);
    return response.data;
};

export const updateAdminRole = async ({ id, data }: { id: number, data: { name: string, description: string, permissionIds: number[] } }): Promise<Role> => {
    const response = await axiosClient.put<Role>(`/admin/roles/${id}`, data);
    return response.data;
};

export const deleteAdminRole = async (id: number) => {
    const response = await axiosClient.delete(`/admin/roles/${id}`);
    return response.data;
};

// ==========================================
// API QUẢN LÝ TÀI KHOẢN (EMPLOYEES)
// ==========================================
export const fetchAdminEmployees = async (page: number = 0, size: number = 5): Promise<PageResponse<Employee>> => {
    const response = await axiosClient.get<PageResponse<Employee>>('/admin/employees', {
        params: { pageNo: page, pageSize: size, sortBy: 'id', sortDir: 'asc' }
    });
    return response.data;
};

export const createAdminEmployee = async (data: any): Promise<Employee> => {
    const response = await axiosClient.post<Employee>('/admin/employees', data);
    return response.data;
};

export const updateAdminEmployee = async ({ id, data }: { id: number, data: any }): Promise<Employee> => {
    const response = await axiosClient.put<Employee>(`/admin/employees/${id}`, data);
    return response.data;
};

export const toggleAdminEmployeeStatus = async (id: number): Promise<string> => {
    const response = await axiosClient.patch<string>(`/admin/employees/${id}/toggle-status`);
    return response.data;
};

// ==========================================
// API QUẢN LÝ KHÁCH HÀNG (CUSTOMERS)
// ==========================================

export const fetchAdminCustomers = async (page: number = 0, size: number = 5): Promise<PageResponse<Customer>> => {
    const response = await axiosClient.get<PageResponse<Customer>>('/admin/customers', {
        params: { pageNo: page, pageSize: size, sortBy: 'id', sortDir: 'desc' }
    });
    return response.data;
};

export const createAdminCustomer = async (data: Partial<Customer>): Promise<Customer> => {
    const response = await axiosClient.post<Customer>('/admin/customers', data);
    return response.data;
};

export const updateAdminCustomer = async ({ id, data }: { id: number, data: Partial<Customer> }): Promise<Customer> => {
    const response = await axiosClient.put<Customer>(`/admin/customers/${id}`, data);
    return response.data;
};

export const toggleAdminCustomerStatus = async (id: number): Promise<string> => {
    const response = await axiosClient.patch<string>(`/admin/customers/${id}/toggle-status`);
    return response.data;
};

// ==========================================
// API QUẢN LÝ NHÂN VIÊN (STAFFS)
// ==========================================

export const fetchAdminStaffs = async (page: number = 0, size: number = 5): Promise<PageResponse<Staff>> => {
    const response = await axiosClient.get<PageResponse<Staff>>('/admin/staffs', {
        params: { pageNo: page, pageSize: size, sortBy: 'id', sortDir: 'desc' }
    });
    return response.data;
};

export const createAdminStaff = async (data: Partial<Staff>): Promise<Staff> => {
    const response = await axiosClient.post<Staff>('/admin/staffs', data);
    return response.data;
};

export const updateAdminStaff = async ({ id, data }: { id: number, data: Partial<Staff> }): Promise<Staff> => {
    const response = await axiosClient.put<Staff>(`/admin/staffs/${id}`, data);
    return response.data;
};

export const toggleAdminStaffStatus = async (id: number): Promise<string> => {
    const response = await axiosClient.patch<string>(`/admin/staffs/${id}/toggle-status`);
    return response.data;
};

export const assignServicesToStaffApi = async (staffId: number, serviceIds: number[]) => {
    const response = await axiosClient.put(`/admin/staffs/${staffId}/services`, { serviceIds });
    return response.data;
};

// ==========================================
// API QUẢN LÝ GIẢM GIÁ (PROMOTIONS)
// ==========================================

export const fetchAdminPromotions = async (pageNo = 0, pageSize = 5): Promise<PageResponse<Promotion>> => {
    const response = await axiosClient.get(`/admin/promotions?pageNo=${pageNo}&pageSize=${pageSize}`);
    return response.data;
};

export const createAdminPromotion = async (data: PromotionPayload): Promise<Promotion> => {
    const response = await axiosClient.post('/admin/promotions', data);
    return response.data;
};

export const updateAdminPromotion = async ({ id, data }: { id: number, data: PromotionPayload }): Promise<Promotion> => {
    const response = await axiosClient.put(`/admin/promotions/${id}`, data);
    return response.data;
};

export const toggleAdminPromotionStatus = async (id: number): Promise<string> => {
    const response = await axiosClient.patch(`/admin/promotions/${id}/toggle-status`);
    return response.data;
};

// ==========================================
// API QUẢN LÝ ĐẶT LỊCH (BOOKINGS)
// ==========================================

export const fetchAdminBookings = async (pageNo = 0, pageSize = 5): Promise<PageResponse<Booking>> => {
    const response = await axiosClient.get(`/admin/bookings?pageNo=${pageNo}&pageSize=${pageSize}`);
    return response.data;
};

export const createAdminBooking = async (data: BookingPayload): Promise<Booking> => {
    const response = await axiosClient.post('/admin/bookings', data);
    return response.data;
};

export const updateAdminBooking = async (id: number, data: BookingPayload): Promise<Booking> => {
    const response = await axiosClient.put<Booking>(`/admin/bookings/${id}`, data);
    return response.data;
};

export const updateAdminBookingStatus = async ({ id, status }: { id: number, status: BookingStatus }): Promise<Booking> => {
    const response = await axiosClient.patch(`/admin/bookings/${id}/status?status=${status}`);
    return response.data;
};

// ==========================================
// API QUẢN LÝ THANH TOÁN (PAYMENTS)
// ==========================================
export const fetchAdminPayments = async (pageNo = 0, pageSize = 5): Promise<PageResponse<Payment>> => {
    const response = await axiosClient.get(`/admin/payments?pageNo=${pageNo}&pageSize=${pageSize}`);
    return response.data;
};

export const processAdminPayment = async (data: PaymentPayload): Promise<Payment> => {
    const response = await axiosClient.post('/admin/payments', data);
    return response.data;
};

export const fetchPaymentByBookingId = async (bookingId: number): Promise<Payment> => {
    const response = await axiosClient.get(`/admin/payments/booking/${bookingId}`);
    return response.data;
};

// ==========================================
// API DASHBOARD
// ==========================================
export const getDashboardStatsApi = async (startDate: string, endDate: string) => {
    const response = await axiosClient.get(`/admin/dashboard`, {
        params: { startDate, endDate }
    });
    return response.data;
};