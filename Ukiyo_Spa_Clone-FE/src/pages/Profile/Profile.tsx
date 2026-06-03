import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiCamera, FiMail, FiPhone, FiLock, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getProfileApi, updateProfileApi, type UpdateProfileRequest } from '../../services/clientApi';
import noImageFallback from '../../assets/images/no-image.svg';

export default function Profile() {
    const { clientUser, clientLogin } = useAuth();
    const toast = useToast();
    const queryClient = useQueryClient();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data: profileData, isLoading } = useQuery({
        queryKey: ['clientProfile'],
        queryFn: getProfileApi
    });

    const [formData, setFormData] = useState({
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        image: '',
        password: '',
        confirmPassword: ''
    });

    useEffect(() => {
        if (profileData) {
            setFormData({
                email: profileData.email || '',
                firstName: profileData.firstName || '',
                lastName: profileData.lastName || '',
                phone: profileData.phone || '',
                image: profileData.image || '',
                password: '',
                confirmPassword: ''
            });
        }
    }, [profileData]);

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
        mutationFn: (data: UpdateProfileRequest) => updateProfileApi(data),
        onSuccess: (updatedCustomer) => {
            if (clientUser) {
                clientLogin({
                    ...clientUser,
                    fullName: `${updatedCustomer.lastName} ${updatedCustomer.firstName}`,
                    image: updatedCustomer.image || ''
                });
            }
            queryClient.invalidateQueries({ queryKey: ['clientProfile'] });
            toast.success("Cập nhật thông tin thành công!");
            setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Có lỗi xảy ra khi cập nhật");
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password && formData.password !== formData.confirmPassword) {
            toast.error("Mật khẩu xác nhận không khớp!");
            return;
        }

        const submitData: any = { ...formData };
        delete submitData.confirmPassword;
        if (!submitData.password) {
            delete submitData.password;
        }

        mutation.mutate(submitData as UpdateProfileRequest);
    };

    if (isLoading) {
        return <div className="p-6 h-full flex items-center justify-center text-stone-500">Đang tải thông tin...</div>;
    }

    return (
        // Giảm padding từ p-8 xuống p-6
        <div className="p-6 h-full flex flex-col">
            <h2 className="text-2xl font-serif text-stone-800 mb-4 pb-3 border-b border-stone-50 shrink-0">Hồ sơ của bạn</h2>

            {/* Thêm class ẩn scrollbar: [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] */}
            <form
                onSubmit={handleSubmit}
                className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
                {/* Giảm gap giữa 2 cột */}
                <div className="flex flex-col md:flex-row gap-8">

                    {/* CỘT TRÁI: Nhập liệu */}
                    <div className="w-full md:w-2/3 space-y-4 order-2 md:order-1"> {/* Giảm space-y-6 xuống space-y-4 */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"> {/* Giảm gap-6 xuống gap-4 */}
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">Họ</label>
                                <input required type="text" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} className="w-full px-4 py-2 bg-stone-50 border border-stone-100 rounded-xl outline-none focus:border-[#8d6e63] transition-all" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">Tên</label>
                                <input required type="text" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} className="w-full px-4 py-2 bg-stone-50 border border-stone-100 rounded-xl outline-none focus:border-[#8d6e63] transition-all" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">Email</label>
                            <div className="relative">
                                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input type="email" disabled value={formData.email} className="w-full pl-11 pr-4 py-2 bg-stone-100 border border-stone-100 rounded-xl text-stone-500 cursor-not-allowed" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">Số điện thoại</label>
                            <div className="relative">
                                <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input required type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full pl-11 pr-4 py-2 bg-stone-50 border border-stone-100 rounded-xl outline-none focus:border-[#8d6e63] transition-all" placeholder="Chưa cập nhật" />
                            </div>
                        </div>

                        {/* Đổi mật khẩu */}
                        <div className="pt-4 mt-4 border-t border-stone-50"> {/* Giảm margin top/padding top */}
                            <div className="flex items-center gap-2 mb-3">
                                <FiLock className="text-[#8d6e63]" />
                                <h3 className="font-medium text-stone-800">Đổi mật khẩu</h3>
                                <span className="text-[11px] text-stone-400 italic">(Bỏ trống nếu không đổi)</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Mật khẩu mới" className="w-full px-4 py-2 bg-stone-50 border border-stone-100 rounded-xl outline-none focus:border-[#8d6e63]" />
                                </div>
                                <div className="space-y-1.5">
                                    <input type="password" value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} placeholder="Xác nhận mật khẩu" className="w-full px-4 py-2 bg-stone-50 border border-stone-100 rounded-xl outline-none focus:border-[#8d6e63]" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CỘT PHẢI: Ảnh */}
                    <div className="w-full md:w-1/3 flex flex-col items-center justify-start order-1 md:order-2">
                        <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wide mb-3">Ảnh đại diện</p>
                        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <div className="w-32 h-32 rounded-full border-4 border-stone-50 overflow-hidden shadow-sm bg-stone-100 relative"> {/* Giảm ảnh từ w-40 h-40 xuống 32 */}
                                <img src={formData.image || noImageFallback} alt="Profile" className={`w-full h-full ${formData.image ? 'object-cover' : 'object-contain p-5 opacity-30'}`} />
                            </div>
                            <div className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                                <FiCamera className="text-white text-xl mb-1" />
                                <span className="text-white text-[10px] font-medium tracking-wider">Chọn ảnh</span>
                            </div>
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/jpeg, image/png, image/jpg" />
                    </div>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-50 flex justify-end">
                    <button type="submit" disabled={mutation.isPending} className="flex items-center gap-2 px-6 py-2.5 bg-[#8d6e63] text-white rounded-xl font-medium hover:bg-[#7b5e54] transition-all shadow-lg shadow-[#8d6e63]/20 disabled:opacity-50">
                        {mutation.isPending ? 'Đang lưu...' : <><FiCheckCircle /> Lưu thay đổi</>}
                    </button>
                </div>
            </form>
        </div>
    );
}