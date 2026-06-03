import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiAlertCircle } from 'react-icons/fi';
import type { Promotion } from '../../../../types';
import { createAdminPromotion, updateAdminPromotion } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import BaseModal from '../../../../components/Admin/BaseModal';

type Props = { isOpen: boolean; onClose: () => void; editingPromotion: Promotion | null };

const defaultFormState = { code: '', description: '', discountPercent: 0, discountAmount: 0, startDate: '', endDate: '' };

export default function PromotionFormModal({ isOpen, onClose, editingPromotion }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();

    const [formData, setFormData] = useState<any>(defaultFormState);

    const formatForInput = (isoString?: string) => {
        if (!isoString) return '';
        return isoString.substring(0, 16);
    };

    useEffect(() => {
        if (isOpen) {
            if (editingPromotion) {
                setFormData({
                    code: editingPromotion.code,
                    description: editingPromotion.description,
                    discountPercent: editingPromotion.discountPercent || 0,
                    discountAmount: editingPromotion.discountAmount || 0,
                    startDate: formatForInput(editingPromotion.startDate),
                    endDate: formatForInput(editingPromotion.endDate),
                });
            } else {
                setFormData(defaultFormState);
            }
            clearAllErrors();
        }
    }, [isOpen, editingPromotion, clearAllErrors]);

    const handleChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
        clearError(field);
    };

    const mutation = useMutation({
        mutationFn: (data: any) => editingPromotion
            ? updateAdminPromotion({ id: editingPromotion.id, data })
            : createAdminPromotion(data),
        onSuccess: () => {
            toast.success(editingPromotion ? 'Cập nhật thành công!' : 'Tạo mới thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminPromotions'] });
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
        const payload = {
            ...formData,
            discountPercent: Number(formData.discountPercent),
            discountAmount: Number(formData.discountAmount)
        };
        mutation.mutate(payload);
    };

    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Hủy bỏ</button>
            <button
                type="submit"
                form="promotion-form"
                disabled={mutation.isPending}
                className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors shadow-sm disabled:opacity-50"
            >
                {mutation.isPending ? 'Đang lưu...' : 'Lưu thông tin'}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={editingPromotion ? 'Cập nhật Khuyến mãi' : 'Tạo chương trình mới'}
            maxWidthClass="max-w-2xl"
            footer={modalFooter}
        >
            <form id="promotion-form" onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
                <div>
                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mã khuyến mãi *</label>
                    <input
                        id="code"
                        required
                        type="text"
                        value={formData.code}
                        onChange={e => handleChange('code', e.target.value.toUpperCase().replace(/\s+/g, ''))}
                        className={`w-full px-4 py-2.5 border rounded outline-none font-mono tracking-wider transition-colors ${errors.code ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`}
                        placeholder="VD: SUMMER2026"
                    />
                    {errors.code && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.code}</p>}
                </div>

                <div>
                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mô tả chương trình *</label>
                    <textarea
                        id="description"
                        required
                        rows={2}
                        value={formData.description}
                        onChange={e => handleChange('description', e.target.value)}
                        className={`w-full px-4 py-2.5 border rounded outline-none resize-none transition-colors ${errors.description ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`}
                        placeholder="Nội dung khuyến mãi..."
                    />
                    {errors.description && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.description}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4 bg-stone-50 p-4 rounded border border-stone-200">
                    <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Giảm theo %</label>
                        <input id="discountPercent" type="number" value={formData.discountPercent} onChange={e => handleChange('discountPercent', e.target.value)} className={`w-full px-4 py-2 border rounded outline-none ${errors.discountPercent ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} />
                        {errors.discountPercent && <p className="text-[11px] text-red-500 mt-1"><FiAlertCircle className="inline mr-1" />{errors.discountPercent}</p>}
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Hoặc Giảm theo số tiền (VNĐ)</label>
                        <input id="discountAmount" type="number" value={formData.discountAmount} onChange={e => handleChange('discountAmount', e.target.value)} className={`w-full px-4 py-2 border rounded outline-none ${errors.discountAmount ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} />
                        {errors.discountAmount && <p className="text-[11px] text-red-500 mt-1"><FiAlertCircle className="inline mr-1" />{errors.discountAmount}</p>}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Ngày bắt đầu *</label>
                        <input id="startDate" required type="datetime-local" value={formData.startDate} onChange={e => handleChange('startDate', e.target.value)} className={`w-full px-4 py-2 border rounded outline-none ${errors.startDate ? 'border-red-500' : 'border-stone-200'}`} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Ngày kết thúc *</label>
                        <input id="endDate" required type="datetime-local" value={formData.endDate} onChange={e => handleChange('endDate', e.target.value)} className={`w-full px-4 py-2 border rounded outline-none ${errors.endDate ? 'border-red-500' : 'border-stone-200'}`} />
                    </div>
                </div>
            </form>
        </BaseModal>
    );
}