import { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiImage, FiUpload, FiAlertCircle } from 'react-icons/fi';
import { createAdminCategory, updateAdminCategory } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import BaseModal from '../../../../components/Admin/BaseModal';

import noImageFallback from '../../../../assets/images/no-image.svg';

type CategoryFormModalProps = { isOpen: boolean; onClose: () => void; editingCategory?: any; };

const defaultFormState = { name: '', description: '', heroImageUrl: '', isActive: true };

export default function CategoryFormModal({ isOpen, onClose, editingCategory }: CategoryFormModalProps) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<any>(defaultFormState);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            if (editingCategory) {
                setFormData({
                    name: editingCategory.name,
                    description: editingCategory.description,
                    heroImageUrl: editingCategory.heroImageUrl,
                    isActive: editingCategory.isActive,
                });
                setImagePreviewUrl(editingCategory.heroImageUrl);
            } else {
                setFormData(defaultFormState);
                setImagePreviewUrl(null);
            }
            clearAllErrors();
        }
    }, [isOpen, editingCategory, clearAllErrors]);

    const handleChange = (field: string, value: string) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
        clearError(field);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                toast.error("Vui lòng chọn ảnh có dung lượng nhỏ hơn 2MB!");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setImagePreviewUrl(base64String);
                setFormData({ ...formData, heroImageUrl: base64String });
                clearError('heroImageUrl'); // Xóa viền đỏ nếu người dùng đã tải ảnh
            };
            reader.readAsDataURL(file);
        }
    };

    const mutation = useMutation({
        mutationFn: (payload: any) => editingCategory
            ? updateAdminCategory({ id: editingCategory.id, data: payload })
            : createAdminCategory(payload),
        onSuccess: () => {
            toast.success(editingCategory ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
            onClose();
        },
        onError: (err: any) => {
            const errorData = err?.response?.data;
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
        mutation.mutate(formData);
    };

    // ĐỊNH NGHĨA FOOTER TRUYỀN VÀO BASE MODAL
    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Hủy bỏ</button>
            <button type="submit" form="category-form" disabled={mutation.isPending} className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm">
                {mutation.isPending ? 'Đang lưu...' : 'Lưu Dữ Liệu'}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={editingCategory ? 'Cập nhật Danh mục' : 'Thêm mới Danh mục'}
            maxWidthClass="max-w-4xl" // Cỡ vừa cho layout 2 cột
            footer={modalFooter}
        >
            <form id="category-form" onSubmit={handleSubmit} className="flex flex-col md:flex-row items-start gap-8 text-left">

                {/* Cột Trái: Upload Ảnh */}
                <div className="w-full md:w-[40%] flex flex-col gap-3">
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-1">Ảnh nền (Hero Image)</label>
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

                    <div
                        id="heroImageUrl"
                        onClick={() => fileInputRef.current?.click()}
                        className={`w-full aspect-[4/3] rounded-lg border-2 border-dashed bg-stone-50 flex flex-col items-center justify-center overflow-hidden relative group transition-colors cursor-pointer ${errors.heroImageUrl ? 'border-red-500 focus-within:ring-2 focus-within:ring-red-200' : 'border-stone-300 hover:border-[#8d6e63]'}`}
                        tabIndex={0}
                        onError={(e) => { (e.target as HTMLImageElement).src = noImageFallback; }}
                    >
                        {imagePreviewUrl || formData.heroImageUrl ? (
                            <img src={imagePreviewUrl || formData.heroImageUrl} alt="Preview" className="w-full h-full object-contain" />
                        ) : (
                            <div className="text-stone-400 flex flex-col items-center p-4 text-center">
                                <FiImage size={48} className={`mb-3 ${errors.heroImageUrl ? 'text-red-300' : 'opacity-30'}`} />
                                <span className="text-sm">{errors.heroImageUrl ? 'Thiếu ảnh' : 'Nhấp để chọn ảnh từ máy tính'}</span>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                            <FiUpload size={32} className="mb-2" />
                            <span className="text-sm font-medium">Thay đổi ảnh</span>
                        </div>
                    </div>
                    {errors.heroImageUrl && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.heroImageUrl}</p>}
                </div>

                {/* Cột Phải: Thông tin Danh mục (Chiếm 60%) */}
                <div className="w-full md:w-[60%] flex flex-col gap-5">
                    <label className="block text-xs font-bold text-stone-800 uppercase tracking-widest border-b border-stone-200 pb-2">Thông tin danh mục</label>

                    <div>
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Tên danh mục *</label>
                        <input
                            id="name"
                            name="name"
                            required
                            type="text"
                            value={formData.name}
                            onChange={e => handleChange('name', e.target.value)}
                            className={`w-full px-4 py-2.5 border rounded outline-none transition-all ${errors.name ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`}
                        />
                        {errors.name && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.name}</p>}
                    </div>

                    <div className="flex flex-col">
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mô tả ngắn *</label>
                        <textarea
                            id="description"
                            name="description"
                            required
                            rows={4} // Giảm xuống 4 dòng để form gọn gàng
                            value={formData.description}
                            onChange={e => handleChange('description', e.target.value)}
                            className={`w-full px-4 py-3 border rounded outline-none resize-none transition-all ${errors.description ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`}
                        ></textarea>
                        {errors.description && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.description}</p>}
                    </div>
                </div>

            </form>
        </BaseModal>
    );
}