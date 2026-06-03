import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query'; // Import React Query

import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { loginApi } from '../../services/authApi';

export default function AdminLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const navigate = useNavigate();
    const { adminLogin } = useAuth();
    const toast = useToast();


    const loginMutation = useMutation({
        mutationFn: loginApi,
        onSuccess: (data: any) => {
            // Kiểm tra xem danh sách quyền có quyền nào của Admin/Nhân viên không
            const isStaffOrAdmin = data.authorities.some((auth: string) => auth !== 'ROLE_CUSTOMER');

            if (!isStaffOrAdmin) {
                // Nếu chỉ là Customer đi lạc vào, đá ra ngay!
                toast.error('Tài khoản này không có quyền truy cập hệ thống quản trị!');
                return;
            }

            toast.success(`Đăng nhập thành công! Chào mừng ${data.fullName}`);

            adminLogin({
                username: data.email || data.username,
                fullName: data.fullName,
                authorities: data.authorities,
                token: data.token
            });

            setTimeout(() => {
                navigate('/admin');
            }, 150);
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại!');
        }
    });

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        loginMutation.mutate({ username, password });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-stone-100">
            <div className="w-full max-w-md bg-white rounded-lg shadow-xl overflow-hidden flex flex-col">
                <div className="bg-[#2c3329] p-8 text-center">
                    <h1 className="text-4xl font-serif font-bold text-white tracking-widest mb-2">UKIYO</h1>
                    <p className="text-stone-400 text-sm tracking-[0.2em] uppercase">Trang Quản Trị</p>
                </div>

                <div className="p-8">
                    <form onSubmit={handleLogin} className="flex flex-col gap-5">

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Tên đăng nhập</label>
                            <input
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-stone-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#8d6e63] focus:border-transparent transition-all"
                                placeholder="admin"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Mật khẩu</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-stone-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#8d6e63] focus:border-transparent transition-all"
                                placeholder="••••••••"
                            />
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 cursor-pointer text-stone-600">
                                <input type="checkbox" className="rounded text-[#8d6e63] focus:ring-[#8d6e63]" />
                                Ghi nhớ đăng nhập
                            </label>
                            <a href="#" className="text-[#8d6e63] hover:underline">Quên mật khẩu?</a>
                        </div>

                        <button
                            type="submit"
                            disabled={loginMutation.isPending} // Dùng isPending của React Query
                            className="w-full bg-[#8d6e63] hover:bg-[#795d54] text-white py-3 rounded-sm font-medium tracking-wide transition-colors mt-4 disabled:opacity-70"
                        >
                            {loginMutation.isPending ? 'Đang xử lý...' : 'Đăng nhập'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}