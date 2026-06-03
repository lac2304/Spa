import axios from 'axios';

const axiosClient = axios.create({
    baseURL: 'http://localhost:8080/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// INTERCEPTOR REQUEST: Tách biệt Token Client và Admin
axiosClient.interceptors.request.use(
    (config) => {
        // NẾU LÀ API ĐĂNG NHẬP HOẶC ĐĂNG KÝ -> TRẢ VỀ LUÔN, KHÔNG GẮN THÊM TOKEN GÌ HẾT!
        if (config.url?.includes('/auth/login') || config.url?.includes('/auth/register')) {
            return config;
        }

        // Nếu URL có chứa '/admin' -> Gắn token Admin
        if (config.url?.includes('/admin')) {
            const adminToken = localStorage.getItem('ukiyo_admin_token');
            if (adminToken && adminToken !== 'undefined') {
                config.headers.Authorization = `Bearer ${adminToken}`;
            }
        }
        // Các trường hợp còn lại (như /customer/profile) -> Gắn token Client
        else {
            const clientToken = localStorage.getItem('ukiyo_client_token');
            if (clientToken && clientToken !== 'undefined') {
                config.headers.Authorization = `Bearer ${clientToken}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// INTERCEPTOR RESPONSE: Xử lý lỗi thông minh hơn
axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const originalRequest = error.config;

        // XỬ LÝ LỖI 401 (HẾT HẠN HOẶC TOKEN SAI) VÀ BỎ QUA NẾU ĐÓ LÀ LỖI TỪ LOGIN
        if (status === 401 && !originalRequest.url?.includes('/auth/login')) {

            // Nếu API bị lỗi là API của Admin -> Xóa token Admin và đá ra trang login Admin
            if (originalRequest.url?.includes('/admin')) {
                localStorage.removeItem('ukiyo_admin_token');
                localStorage.removeItem('ukiyo_admin_user');
                alert('Phiên đăng nhập Admin đã hết hạn hoặc không hợp lệ!');
                window.location.href = '/admin/login';
            }
            // Nếu API bị lỗi là của Client -> Xóa token Client và đá ra trang login Client
            else {
                localStorage.removeItem('ukiyo_client_token');
                localStorage.removeItem('ukiyo_client_user');
                alert('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!');
                window.location.href = '/login';
            }
        }

        // XỬ LÝ LỖI 403 (KHÔNG CÓ QUYỀN) - Tuyệt đối không đá văng ra ngoài
        if (status === 403) {
            console.error("Lỗi 403: Backend từ chối quyền truy cập vào URL: ", originalRequest.url);
        }

        return Promise.reject(error);
    }
);

export default axiosClient;