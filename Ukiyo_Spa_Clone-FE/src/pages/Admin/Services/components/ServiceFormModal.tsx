import { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiTrash2, FiImage, FiUpload, FiAlertCircle } from 'react-icons/fi';
import { createAdminService, updateAdminService } from '../../../../services/adminApi';
import { useCategories } from '../../../../hooks/useCategories';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import type { Category } from '../../../../types';
import noImageFallback from '../../../../assets/images/no-image.svg';
import BaseModal from '../../../../components/Admin/BaseModal';

type ServiceFormModalProps = { isOpen: boolean; onClose: () => void; editingService?: any; };

const defaultFormState = {
    name: '', description: '', imageUrl: '', isActive: true,
    categoryId: '', options: [] as any[], notes: [] as string[], gallery: [] as any[]
};

export default function ServiceFormModal({ isOpen, onClose, editingService }: ServiceFormModalProps) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { data: categories } = useCategories();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<any>(defaultFormState);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            if (editingService) {
                setFormData({
                    ...editingService,
                    categoryId: editingService.category?.id || editingService.categoryId || '',
                    options: editingService.options || [],
                    notes: editingService.notes || [],
                    gallery: editingService.gallery || [],
                });
                setImagePreviewUrl(editingService.imageUrl);
            } else {
                setFormData(defaultFormState);
                setImagePreviewUrl(null);
            }
            clearAllErrors();
        }
    }, [isOpen, editingService, clearAllErrors]);

    const handleChange = (field: string, value: any) => {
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
                setFormData({ ...formData, imageUrl: base64String });
                clearError('imageUrl');
            };
            reader.readAsDataURL(file);
        }
    };

    const mutation = useMutation({
        mutationFn: (payload: any) => editingService
            ? updateAdminService({ id: editingService.id, data: payload })
            : createAdminService(payload),
        onSuccess: () => {
            toast.success(editingService ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminServices'] });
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
        const payload = { ...formData, categoryId: Number(formData.categoryId) };
        mutation.mutate(payload);
    };

    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Hủy bỏ</button>
            <button
                type="submit"
                form="service-form"
                disabled={mutation.isPending || formData.options.length === 0}
                className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm"
            >
                {mutation.isPending ? 'Đang lưu...' : 'Lưu Dịch Vụ'}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={editingService ? 'Cập nhật Dịch vụ Spa' : 'Thêm mới Dịch vụ Spa'}
            maxWidthClass="max-w-4xl"
            footer={modalFooter}
        >
            <form id="service-form" onSubmit={handleSubmit} className="flex flex-col md:flex-row items-start gap-8 text-left">

                {/* === CỘT TRÁI (40%): ẢNH ĐẠI DIỆN === */}
                <div className="w-full md:w-[40%] flex flex-col gap-5 border-r border-stone-100 pr-6">
                    <div className="flex flex-col gap-2">
                        <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest">Ảnh đại diện</label>
                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        <div id="imageUrl" onClick={() => fileInputRef.current?.click()} className={`w-full aspect-[4/3] rounded-lg border-2 border-dashed bg-stone-50 flex flex-col items-center justify-center overflow-hidden relative group transition-colors cursor-pointer ${errors.imageUrl ? 'border-red-500 focus-within:ring-2 focus-within:ring-red-200' : 'border-stone-300 hover:border-[#8d6e63]'}`}>
                            {imagePreviewUrl || formData.imageUrl ? (
                                <img src={imagePreviewUrl || formData.imageUrl} alt="Preview" className="w-full h-full object-contain bg-stone-100" onError={(e) => { e.currentTarget.src = noImageFallback; }} />
                            ) : (
                                <div className="text-stone-400 flex flex-col items-center p-4 text-center">
                                    <FiImage size={48} className={`mb-3 ${errors.imageUrl ? 'text-red-300' : 'opacity-30'}`} />
                                    <span className="text-sm">{errors.imageUrl ? 'Thiếu ảnh' : 'Nhấp để chọn ảnh'}</span>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                <FiUpload size={32} className="mb-2" />
                                <span className="text-sm font-medium">Thay đổi ảnh</span>
                            </div>
                        </div>
                        {errors.imageUrl && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.imageUrl}</p>}
                    </div>
                </div>

                {/* === CỘT PHẢI (60%): THÔNG TIN & GÓI === */}
                <div className="w-full md:w-[60%] flex flex-col gap-4 min-h-0 pl-2">
                    <label className="block text-xs font-bold text-stone-800 uppercase tracking-widest border-b border-stone-200 pb-2 shrink-0">Thông tin dịch vụ</label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
                        <div>
                            <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Tên dịch vụ *</label>
                            <input id="name" required type="text" value={formData.name} onChange={e => handleChange('name', e.target.value)} className={`w-full px-3 py-2 text-sm border rounded outline-none transition-all ${errors.name ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} />
                            {errors.name && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Thuộc danh mục *</label>
                            <select id="categoryId" required value={formData.categoryId} onChange={e => handleChange('categoryId', e.target.value)} className={`w-full px-3 py-2 text-sm border rounded outline-none transition-all bg-white ${errors.categoryId ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`}>
                                <option value="" disabled>-- Chọn danh mục --</option>
                                {categories?.map((cat: Category) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                            {errors.categoryId && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.categoryId}</p>}
                        </div>
                    </div>

                    <div className="flex flex-col shrink-0">
                        <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Mô tả dịch vụ *</label>
                        <textarea id="description" required rows={3} value={formData.description} onChange={e => handleChange('description', e.target.value)} className={`w-full px-3 py-2 text-sm border rounded outline-none resize-none transition-all ${errors.description ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`}></textarea>
                        {errors.description && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.description}</p>}
                    </div>

                    {/* === KHUNG QUẢN LÝ GÓI & GIÁ === */}
                    <div className="flex flex-col flex-1 min-h-0 bg-stone-50 border border-stone-200 rounded-lg p-4 mt-1">
                        <div className="flex justify-between items-center mb-3 shrink-0">
                            <div>
                                <h3 className="text-[11px] font-bold text-stone-800 uppercase tracking-widest">Các tuỳ chọn & Giá tiền</h3>
                                {formData.options.length === 0 && <p className="text-[10px] text-red-500 mt-0.5">Bắt buộc thêm ít nhất 1 gói!</p>}
                            </div>
                            <button type="button" onClick={() => setFormData({ ...formData, options: [...formData.options, { optionName: '', durationMinutes: 60, price: 0 }] })} className="text-[10px] flex items-center gap-1 bg-[#2c3329] text-white px-3 py-1.5 rounded transition-colors hover:bg-black shadow-sm font-bold uppercase tracking-wide">
                                <FiPlus size={12} /> Thêm Gói
                            </button>
                        </div>

                        {/* Ép chết max-h-[125px] -> Vừa khít đúng 2 dòng, qua dòng 3 tự tạo scrollbar tàng hình */}
                        <div className="overflow-y-auto max-h-[125px] pr-2 space-y-3 custom-scrollbar [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-stone-300 [&::-webkit-scrollbar-thumb]:rounded-full">
                            {formData.options.map((opt: any, index: number) => (
                                <div key={index} className="flex gap-2 items-center bg-white p-2.5 rounded border border-stone-200 shadow-sm">
                                    <div className="flex-1">
                                        <input type="text" placeholder="Tên gói (VD: Đá nóng)..." value={opt.optionName || ''} onChange={e => { const newOpts = [...formData.options]; newOpts[index].optionName = e.target.value; setFormData({ ...formData, options: newOpts }); }} className="w-full px-2 py-1.5 text-xs border border-stone-300 rounded focus:outline-none focus:ring-1 focus:ring-[#8d6e63]" />
                                    </div>

                                    <div className="flex gap-2 shrink-0">
                                        <div className="flex items-center w-[85px] border border-stone-300 rounded px-1.5 focus-within:ring-1 focus-within:ring-[#8d6e63] bg-white">
                                            <input type="number" min="0" value={opt.durationMinutes} onChange={e => { const newOpts = [...formData.options]; newOpts[index].durationMinutes = Number(e.target.value); setFormData({ ...formData, options: newOpts }); }} className="w-full text-xs py-1.5 text-right outline-none" />
                                            <span className="text-stone-400 text-[9px] font-bold ml-1">P</span>
                                        </div>
                                        <div className="flex items-center w-[110px] border border-stone-300 rounded px-1.5 focus-within:ring-1 focus-within:ring-[#8d6e63] bg-white">
                                            <input type="number" min="0" value={opt.price} onChange={e => { const newOpts = [...formData.options]; newOpts[index].price = Number(e.target.value); setFormData({ ...formData, options: newOpts }); }} className="w-full text-xs py-1.5 text-right outline-none" />
                                            <span className="text-stone-400 text-[9px] font-bold ml-1">VNĐ</span>
                                        </div>
                                    </div>

                                    <button type="button" onClick={() => { const newOpts = formData.options.filter((_: any, i: number) => i !== index); setFormData({ ...formData, options: newOpts }); }} className="text-red-400 hover:text-red-600 p-1.5 transition-colors shrink-0">
                                        <FiTrash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </form>
        </BaseModal>
    );
}