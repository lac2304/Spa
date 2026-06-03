import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ClientProtectedRoute() {
    const { clientUser } = useAuth();
    const token = localStorage.getItem('ukiyo_client_token');

    // Nếu không có user trong State và cũng không có token, đá về trang đăng nhập
    if (!clientUser && !token) {
        return <Navigate to="/login" replace />;
    }

    // Backend đang yêu cầu @PreAuthorize("hasRole('CUSTOMER')")
    const isCustomer = clientUser?.authorities?.includes('CUSTOMER') || clientUser?.authorities?.includes('ROLE_CUSTOMER');

    // Nếu có đăng nhập nhưng không phải khách hàng (ví dụ: đang dùng tk admin nhưng vô tình lọt vào)
    if (clientUser && !isCustomer) {
        return <Navigate to="/" replace />;
    }

    // Nếu hợp lệ, cho phép render các component con (trang Profile, Lịch sử...)
    return <Outlet />;
}