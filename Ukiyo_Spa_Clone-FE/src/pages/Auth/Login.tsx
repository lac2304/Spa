import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { loginApi } from '../../services/authApi';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export default function Login() {
    const navigate = useNavigate();
    const { clientLogin } = useAuth();
    const toast = useToast();
    const [formData, setFormData] = useState({ username: '', password: '' });

    const mutation = useMutation({
        mutationFn: loginApi,
        onSuccess: (data) => {
            clientLogin(data);
            toast.success('Đăng nhập thành công!');
            navigate('/');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Đăng nhập thất bại');
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        mutation.mutate(formData);
    };

    return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-stone-100">
                <h2 className="text-3xl font-serif text-center mb-8 text-stone-800">Đăng nhập</h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <input
                        type="email" placeholder="Email" required
                        className="w-full px-4 py-3 rounded-lg border border-stone-200 outline-none focus:border-[#8d6e63]"
                        value={formData.username}
                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                    />
                    <input
                        type="password" placeholder="Mật khẩu" required
                        className="w-full px-4 py-3 rounded-lg border border-stone-200 outline-none focus:border-[#8d6e63]"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                    />
                    <button
                        disabled={mutation.isPending}
                        className="w-full py-3 bg-[#8d6e63] text-white rounded-lg hover:bg-[#7b5e54] transition-colors"
                    >
                        {mutation.isPending ? 'Đang xử lý...' : 'Đăng nhập'}
                    </button>
                </form>
                <p className="mt-6 text-center text-stone-500 text-sm">
                    Chưa có tài khoản? <Link to="/register" className="text-[#8d6e63] font-bold">Đăng ký ngay</Link>
                </p>
            </div>
        </div>
    );
}