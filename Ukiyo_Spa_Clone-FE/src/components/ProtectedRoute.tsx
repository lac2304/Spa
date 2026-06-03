import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute() {
    const { adminUser } = useAuth();

    // Đọc thêm token dự phòng từ LocalStorage để chống lỗi bất đồng bộ
    const token = localStorage.getItem('ukiyo_admin_token');

    // Nếu cả State và LocalStorage đều trống thì mới đuổi ra ngoài
    if (!adminUser && !token) {
        return <Navigate to="/admin/login" replace />;
    }

    return <Outlet />;
}