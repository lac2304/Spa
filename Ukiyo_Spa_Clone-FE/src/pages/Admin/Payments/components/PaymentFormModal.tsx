import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiAlertCircle, FiCheck, FiInfo } from 'react-icons/fi';
import { processAdminPayment } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import BaseModal from '../../../../components/Admin/BaseModal';

type Props = { isOpen: boolean; onClose: () => void; };

const defaultForm = { bookingId: '', amount: '', paymentMethod: 'CASH', transactionId: '' };

export default function PaymentFormModal({ isOpen, onClose }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();
    const [formData, setFormData] = useState<any>(defaultForm);

    useEffect(() => {
        if (isOpen) {
            setFormData(defaultForm);
            clearAllErrors();
        }
    }, [isOpen, clearAllErrors]);

    const handleChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
        clearError(field);
    };

    const mutation = useMutation({
        mutationFn: (data: any) => processAdminPayment(data),
        onSuccess: () => {
            toast.success('Xử lý thanh toán thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminPayments'] });
            onClose();
        },
        onError: (err: any) => {
            const errorData = err?.response?.data;
            if (handleBackendErrors(errorData)) {
                toast.error('Vui lòng kiểm tra lại các trường báo đỏ!');
            } else if (errorData?.message) {
                toast.error(errorData.message);
            } else {
                toast.error('Lỗi hệ thống khi xử lý thanh toán!');
            }
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            bookingId: Number(formData.bookingId),
            amount: formData.amount ? Number(formData.amount) : undefined,
            paymentMethod: formData.paymentMethod,
            transactionId: formData.transactionId || undefined
        };
        mutation.mutate(payload);
    };

    const footer = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Đóng</button>
            <button
                type="submit"
                form="payment-form"
                disabled={mutation.isPending}
                className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
            >
                {mutation.isPending ? 'Đang xử lý...' : <><FiCheck /> Hoàn tất thanh toán</>}
            </button>
        </>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title="Xử lý Thanh toán mới" maxWidthClass="max-w-xl" footer={footer}>
            <form id="payment-form" onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-100 flex items-start gap-3 mb-2">
                    <FiInfo className="text-amber-500 mt-1 shrink-0" />
                    <p className="text-xs text-amber-800 leading-relaxed">
                        Nhập mã lịch hẹn (Booking ID) để tiến hành thanh toán. Hệ thống sẽ tự động cập nhật trạng thái lịch hẹn sang <b>COMPLETED</b> sau khi thanh toán thành công.
                    </p>
                </div>

                <div>
                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mã lịch hẹn (Booking ID) *</label>
                    <input id="bookingId" required type="number" value={formData.bookingId} onChange={e => handleChange('bookingId', e.target.value)} className={`w-full px-4 py-2.5 border rounded outline-none transition-all ${errors.bookingId ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} placeholder="VD: 102" />
                    {errors.bookingId && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.bookingId}</p>}
                </div>

                <div>
                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Số tiền thanh toán (VND)</label>
                    <input id="amount" type="number" value={formData.amount} onChange={e => handleChange('amount', e.target.value)} className="w-full px-4 py-2.5 border border-stone-200 rounded outline-none focus:ring-2 focus:ring-[#8d6e63]" placeholder="Bỏ trống để dùng giá trị từ Booking" />
                    <p className="text-[10px] text-stone-400 mt-1 italic">* Nếu bỏ trống, hệ thống sẽ tự động lấy tổng tiền cuối cùng của lịch hẹn.</p>
                </div>

                <div>
                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Phương thức thanh toán *</label>
                    <select id="paymentMethod" required value={formData.paymentMethod} onChange={e => handleChange('paymentMethod', e.target.value)} className="w-full px-4 py-2.5 border border-stone-200 rounded outline-none focus:ring-2 focus:ring-[#8d6e63] bg-white">
                        <option value="CASH">Tiền mặt (Cash)</option>
                        <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
                        <option value="CREDIT_CARD">Thẻ tín dụng (POS)</option>
                    </select>
                </div>

                {(formData.paymentMethod === 'BANK_TRANSFER' || formData.paymentMethod === 'CREDIT_CARD') && (
                    <div className="animate-fade-in">
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mã giao dịch (Transaction ID)</label>
                        <input id="transactionId" type="text" value={formData.transactionId} onChange={e => handleChange('transactionId', e.target.value)} className="w-full px-4 py-2.5 border border-stone-200 rounded outline-none focus:ring-2 focus:ring-[#8d6e63] font-mono" placeholder="Mã tham chiếu ngân hàng..." />
                    </div>
                )}
            </form>
        </BaseModal>
    );
}