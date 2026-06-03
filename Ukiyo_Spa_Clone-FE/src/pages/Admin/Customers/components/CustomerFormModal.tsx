import { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiAlertCircle, FiCamera } from 'react-icons/fi';
import type { Customer } from '../../../../types';
import { createAdminCustomer, updateAdminCustomer } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import BaseModal from '../../../../components/Admin/BaseModal';
import noImageFallback from '../../../../assets/images/no-image.svg';

type Props = { isOpen: boolean; onClose: () => void; editingCustomer: Customer | null };

export default function CustomerFormModal({ isOpen, onClose, editingCustomer }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();

    // Tham chiếu đến thẻ input file ẩn
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<Partial<Customer> & { password?: string }>({
        firstName: '', lastName: '', email: '', phone: '', password: '', image: ''
    });

    useEffect(() => {
        if (isOpen) {
            if (editingCustomer) {
                setFormData({
                    firstName: editingCustomer.firstName,
                    lastName: editingCustomer.lastName,
                    email: editingCustomer.email,
                    phone: editingCustomer.phone,
                    image: editingCustomer.image || '',
                    password: '' // Luôn để trống khi mở form sửa
                });
            } else {
                setFormData({ firstName: '', lastName: '', email: '', phone: '', password: '', image: '' });
            }
            clearAllErrors();
        }
    }, [isOpen, editingCustomer, clearAllErrors]);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        clearError(field);
    };

    // Hàm xử lý khi chọn file ảnh từ máy
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Kiểm tra định dạng hoặc dung lượng nếu cần (Ví dụ: giới hạn 2MB)
            if (file.size > 2 * 1024 * 1024) {
                toast.error("Kích thước ảnh không được vượt quá 2MB");
                return;
            }

            // Đọc file và chuyển sang Base64
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                handleChange('image', base64String); // Lưu chuỗi Base64 vào formData
            };
            reader.readAsDataURL(file);
        }
    };

    const mutation = useMutation({
        mutationFn: (data: typeof formData) => {
            return editingCustomer
                ? updateAdminCustomer({ id: editingCustomer.id, data })
                : createAdminCustomer(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminCustomers'] });
            toast.success(editingCustomer ? 'Cập nhật khách hàng thành công!' : 'Thêm khách hàng thành công!');
            onClose();
        },
        onError: (error: any) => {
            const errorData = error?.response?.data;
            if (handleBackendErrors(errorData)) {
                toast.error('Vui lòng kiểm tra lại các trường báo đỏ!');
            } else if (errorData?.message) {
                toast.error(errorData.message);
            } else {
                toast.error('Lỗi hệ thống. Vui lòng thử lại sau!');
            }
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const payload = { ...formData };
        // Nếu đang trong chế độ cập nhật và mật khẩu bị bỏ trống, set về null để backend không lưu chuỗi rỗng
        if (editingCustomer && !payload.password) {
            (payload as any).password = null;
        }

        mutation.mutate(payload);
    };

    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-sm font-medium text-stone-600 bg-stone-100 rounded hover:bg-stone-200 transition-colors">
                Hủy
            </button>
            <button type="submit" form="customer-form" disabled={mutation.isPending} className="px-6 py-2.5 text-sm font-medium text-white bg-[#8d6e63] rounded hover:bg-[#7b5e54] transition-colors disabled:opacity-50 shadow-sm">
                {mutation.isPending ? 'Đang lưu...' : (editingCustomer ? 'Cập nhật' : 'Thêm mới')}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={editingCustomer ? "Cập nhật khách hàng" : "Thêm khách hàng mới"}
            maxWidthClass="max-w-4xl" // Mở rộng modal một chút để chứa giao diện 2 cột thoải mái hơn
            footer={modalFooter}
        >
            <form id="customer-form" onSubmit={handleSubmit} className="flex flex-col">
                {/* Thiết kế 2 cột cho màn hình lớn (md), 1 cột cho màn hình nhỏ */}
                <div className="flex flex-col md:flex-row gap-8">

                    {/* Cột trái: Khu vực tải ảnh */}
                    <div className="w-full md:w-1/3 flex flex-col items-center">
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-3 w-full text-center">
                            Ảnh đại diện
                        </label>

                        {/* Container ảnh với hiệu ứng hover (group) */}
                        <div
                            className="relative w-40 h-40 rounded-full border-2 border-dashed border-stone-300 overflow-hidden group cursor-pointer bg-stone-50"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <img
                                src={formData.image || noImageFallback}
                                alt="Avatar"
                                className={`w-full h-full ${formData.image ? 'object-cover' : 'object-contain p-4'}`}
                            />

                            {/* Lớp phủ đen hiện lên khi hover */}
                            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <FiCamera className="text-white text-2xl mb-1" />
                                <span className="text-white text-[11px] font-medium tracking-wide">Đổi ảnh</span>
                            </div>
                        </div>

                        {/* Thẻ input ẩn để chọn file */}
                        <input
                            type="file"
                            accept="image/jpeg, image/png, image/jpg"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleImageChange}
                        />

                        <p className="text-[11px] text-stone-400 mt-4 text-center leading-relaxed">
                            Định dạng: JPG, PNG. <br /> Dung lượng tối đa 2MB.
                        </p>
                    </div>

                    {/* Cột phải: Thông tin nhập liệu */}
                    <div className="w-full md:w-2/3 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Họ</label>
                                <input required type="text" value={formData.lastName} onChange={e => handleChange('lastName', e.target.value)} className={`w-full px-4 py-2.5 border rounded outline-none transition-colors ${errors.lastName ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} placeholder="Nguyễn Văn" />
                                {errors.lastName && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.lastName}</p>}
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Tên</label>
                                <input required type="text" value={formData.firstName} onChange={e => handleChange('firstName', e.target.value)} className={`w-full px-4 py-2.5 border rounded outline-none transition-colors ${errors.firstName ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} placeholder="A" />
                                {errors.firstName && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.firstName}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Số điện thoại</label>
                            <input required type="text" value={formData.phone} onChange={e => handleChange('phone', e.target.value)} className={`w-full px-4 py-2.5 border rounded outline-none transition-colors ${errors.phone ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} placeholder="0987654321" />
                            {errors.phone && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.phone}</p>}
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Email</label>
                            <input required type="email" value={formData.email} onChange={e => handleChange('email', e.target.value)} className={`w-full px-4 py-2.5 border rounded outline-none transition-colors ${errors.email ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} placeholder="example@gmail.com" />
                            {errors.email && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">
                                Mật khẩu {editingCustomer && <span className="text-stone-400 font-normal italic lowercase">(Bỏ trống nếu không đổi)</span>}
                            </label>
                            <input required={!editingCustomer} type="password" value={formData.password} onChange={e => handleChange('password', e.target.value)} className={`w-full px-4 py-2.5 border rounded outline-none transition-colors ${errors.password ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} placeholder="••••••••" />
                            {errors.password && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.password}</p>}
                        </div>
                    </div>
                </div>
            </form>
        </BaseModal>
    );
}