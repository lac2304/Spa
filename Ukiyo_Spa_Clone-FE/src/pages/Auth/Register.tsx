import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { FiAlertCircle, FiCamera } from 'react-icons/fi';
import { registerApi, type RegisterData } from '../../services/authApi';
import { useToast } from '../../contexts/ToastContext';
import noImageFallback from '../../assets/images/no-image.svg';

export default function Register() {
    const navigate = useNavigate();
    const toast = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        phone: '',
        image: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    // Xử lý chọn ảnh và chuyển Base64
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                toast.error("Ảnh không được vượt quá 2MB");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const mutation = useMutation({
        mutationFn: (data: RegisterData) => registerApi(data),
        onSuccess: () => {
            toast.success('Đăng ký thành công! Vui lòng đăng nhập.');
            navigate('/login');
        },
        onError: (error: any) => {
            const responseData = error.response?.data;

            // Xử lý thông minh: Bắt cả trường hợp Backend trả về {"phone": "lỗi..."} hoặc {"errors": {"phone": "lỗi..."}}
            if (responseData?.errors) {
                setErrors(responseData.errors);
            } else if (responseData && typeof responseData === 'object' && !responseData.message && !responseData.error) {
                setErrors(responseData);
            } else {
                toast.error(responseData?.message || 'Đăng ký thất bại');
            }
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        if (formData.password !== formData.confirmPassword) {
            setErrors({ confirmPassword: 'Mật khẩu xác nhận không khớp' });
            return;
        }

        // Tạo object data để gửi lên (loại bỏ confirmPassword)
        const { confirmPassword, ...submitData } = formData;
        mutation.mutate(submitData);
    };

    return (
        <div className="min-h-screen bg-[#fcfaf8] flex items-center justify-center p-6">
            <div className="max-w-4xl w-full bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden flex flex-col md:flex-row">

                {/* Cột trái: Brand & Image Upload */}
                <div className="w-full md:w-2/5 bg-[#8d6e63] p-10 text-white flex flex-col items-center justify-center text-center">
                    <h2 className="text-3xl font-serif mb-6">Tham gia Ukiyo</h2>
                    <p className="text-stone-200 text-sm mb-8 leading-relaxed">
                        Tạo tài khoản để nhận ưu đãi và quản lý lịch hẹn Spa của bạn dễ dàng hơn.
                    </p>

                    {/* Khu vực chọn ảnh */}
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className="w-32 h-32 rounded-full border-2 border-white/30 overflow-hidden bg-white/10 flex items-center justify-center">
                            <img
                                src={formData.image || noImageFallback}
                                alt="Avatar"
                                className={`w-full h-full ${formData.image ? 'object-cover' : 'object-contain p-4 opacity-50'}`}
                            />
                        </div>
                        <div className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <FiCamera className="text-2xl mb-1" />
                            <span className="text-[10px] font-medium">Tải ảnh lên</span>
                        </div>
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                    <p className="mt-4 text-[11px] text-stone-300 italic">Ảnh đại diện (không bắt buộc)</p>
                </div>

                {/* Cột phải: Form thông tin */}
                <div className="w-full md:w-3/5 p-10">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Họ</label>
                                <input
                                    required type="text"
                                    className={`w-full px-4 py-2.5 bg-stone-50 border rounded-lg outline-none transition-all text-sm ${errors.lastName ? 'border-red-500 focus:border-red-500' : 'border-stone-200 focus:border-[#8d6e63]'}`}
                                    value={formData.lastName}
                                    onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                                />
                                {errors.lastName && <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.lastName}</p>}
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Tên</label>
                                <input
                                    required type="text"
                                    className={`w-full px-4 py-2.5 bg-stone-50 border rounded-lg outline-none transition-all text-sm ${errors.firstName ? 'border-red-500 focus:border-red-500' : 'border-stone-200 focus:border-[#8d6e63]'}`}
                                    value={formData.firstName}
                                    onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                                />
                                {errors.firstName && <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.firstName}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Số điện thoại</label>
                            <input
                                required type="tel"
                                className={`w-full px-4 py-2.5 bg-stone-50 border rounded-lg outline-none transition-all text-sm ${errors.phone ? 'border-red-500 focus:border-red-500' : 'border-stone-200 focus:border-[#8d6e63]'}`}
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />
                            {errors.phone && <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.phone}</p>}
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Email</label>
                            <input
                                required type="email"
                                className={`w-full px-4 py-2.5 bg-stone-50 border rounded-lg outline-none transition-all text-sm ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-stone-200 focus:border-[#8d6e63]'}`}
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                            {errors.email && <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.email}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mật khẩu</label>
                                <input
                                    required type="password"
                                    className={`w-full px-4 py-2.5 bg-stone-50 border rounded-lg outline-none transition-all text-sm ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-stone-200 focus:border-[#8d6e63]'}`}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                />
                                {errors.password && <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.password}</p>}
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Xác nhận</label>
                                <input
                                    required type="password"
                                    className={`w-full px-4 py-2.5 bg-stone-50 border rounded-lg outline-none transition-all text-sm ${errors.confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-stone-200 focus:border-[#8d6e63]'}`}
                                    value={formData.confirmPassword}
                                    onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                                />
                                {errors.confirmPassword && <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.confirmPassword}</p>}
                            </div>
                        </div>

                        <button
                            disabled={mutation.isPending}
                            className="w-full py-3 bg-[#8d6e63] text-white rounded-xl font-medium hover:bg-[#7b5e54] transition-all shadow-lg shadow-stone-200 mt-4 disabled:opacity-50"
                        >
                            {mutation.isPending ? 'Đang khởi tạo...' : 'Đăng ký ngay'}
                        </button>

                        <p className="text-center text-stone-500 text-sm mt-6">
                            Đã có tài khoản? <Link to="/login" className="text-[#8d6e63] font-bold hover:underline">Đăng nhập</Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}