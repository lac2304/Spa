import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { FiArrowLeft, FiX, FiCalendar, FiTag, FiCheckCircle, FiEdit3 } from 'react-icons/fi';
import { checkPromotionApi, type PromotionCheckResponse } from '../../../services/clientApi';
import type { BookingCartItem } from '../BookingFlow';

type Props = {
    cartItems: BookingCartItem[];
    bookingDate: string;
    notes: string;
    setNotes: (notes: string) => void;
    promotionCode: string;
    setPromotionCode: (code: string) => void;
    onPrev: () => void;
    onConfirm: () => void;
    isSubmitting: boolean;
};

export default function Step3Review({
    cartItems, bookingDate, notes, setNotes,
    promotionCode, setPromotionCode, onPrev, onConfirm, isSubmitting
}: Props) {

    const [inputCode, setInputCode] = useState(promotionCode || '');
    const [appliedPromo, setAppliedPromo] = useState<PromotionCheckResponse | null>(null);
    const [promoError, setPromoError] = useState('');

    const checkPromoMutation = useMutation<PromotionCheckResponse, any, string>({
        mutationFn: (code) => checkPromotionApi(code),
        onSuccess: (data) => {
            setAppliedPromo(data);
            setPromotionCode(data.code);
            setPromoError('');
            setInputCode('');
        },
        onError: (err) => {
            const errorMessage = err?.response?.data?.message || 'Mã giảm giá không hợp lệ hoặc đã hết hạn.';
            setPromoError(errorMessage);
            setAppliedPromo(null);
            setPromotionCode('');
        }
    });

    const handleApplyPromo = () => {
        if (!inputCode.trim()) return;
        checkPromoMutation.mutate(inputCode.trim().toUpperCase());
    };

    const handleRemovePromo = () => {
        setAppliedPromo(null);
        setPromotionCode('');
        setPromoError('');
    };

    const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);

    let discountAmount = 0;
    if (appliedPromo) {
        if (appliedPromo.discountPercent && appliedPromo.discountPercent > 0) {
            discountAmount = (subtotal * appliedPromo.discountPercent) / 100;
        } else if (appliedPromo.discountAmount && appliedPromo.discountAmount > 0) {
            discountAmount = appliedPromo.discountAmount;
        }
    }

    const totalPrice = Math.max(0, subtotal - discountAmount);

    const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="flex flex-col h-full bg-[#f8f9f7]">
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-stone-200 shrink-0">
                <button onClick={onPrev} disabled={isSubmitting} className="p-2 border border-stone-200 rounded-full hover:bg-stone-50 transition-colors disabled:opacity-50">
                    <FiArrowLeft size={18} className="text-stone-600" />
                </button>
                <h1 className="text-lg font-bold text-stone-800">Xác nhận Đặt lịch</h1>
                <button className="p-2 border border-stone-200 rounded-full opacity-0 pointer-events-none">
                    <FiX size={18} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto w-full max-w-[1150px] mx-auto p-4 md:p-6 gap-6 md:gap-8 flex flex-col lg:flex-row">

                <div className="flex-1 flex flex-col gap-6 min-w-0">
                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-stone-800">Chi tiết dịch vụ</h2>
                            <button onClick={onPrev} className="text-[#8d6e63] text-sm font-bold flex items-center gap-1.5 hover:underline">
                                <FiEdit3 /> Thay đổi
                            </button>
                        </div>

                        <div className="flex items-start gap-4 mb-8 p-4 bg-stone-50 rounded-xl border border-stone-100">
                            <div className="w-12 h-12 rounded-full bg-white border border-stone-200 flex items-center justify-center text-[#8d6e63] shrink-0 shadow-sm">
                                <FiCalendar size={20} />
                            </div>
                            <div>
                                <p className="text-sm text-stone-500 font-medium mb-1">Ngày hẹn của bạn</p>
                                <p className="text-base font-bold text-stone-800 capitalize">
                                    {new Date(bookingDate).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {cartItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-start py-4 border-b border-stone-100 last:border-0 last:pb-0">
                                    <div className="pr-4">
                                        <h3 className="font-bold text-stone-800 text-base">{item.serviceName.split('|')[0].trim()}</h3>
                                        <p className="text-sm text-stone-500 mt-1 flex items-center gap-2">
                                            {/* Thông minh: Nếu optionName khác duration thì hiển thị thêm duration */}
                                            {item.optionName} {item.optionName !== `${item.duration} phút` && `• ${item.duration} phút`}
                                        </p>
                                        <p className="text-sm font-bold text-[#8d6e63] mt-1.5 bg-[#8d6e63]/10 w-max px-2.5 py-1 rounded-md">
                                            {item.startTime} • {item.staffName}
                                        </p>
                                    </div>
                                    <span className="font-bold text-stone-800 whitespace-nowrap">{formatPrice(item.price)}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm mb-6 lg:mb-0">
                        <h2 className="text-lg font-bold text-stone-800 mb-4">Ghi chú cho Spa (Không bắt buộc)</h2>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Vd: Tôi muốn massage lực nhẹ, tôi đi cùng bạn..."
                            rows={4}
                            className="w-full p-4 border border-stone-200 rounded-xl outline-none focus:border-[#8d6e63] focus:ring-1 focus:ring-[#8d6e63] resize-none text-sm text-stone-700 transition-all"
                        ></textarea>
                    </div>
                </div>

                <div className="w-full lg:w-[380px] shrink-0">
                    <div className="bg-white border border-stone-200 rounded-2xl shadow-sm flex flex-col h-fit sticky top-0">

                        <div className="p-6 border-b border-stone-100 bg-stone-50/50 rounded-t-2xl">
                            <h3 className="text-sm font-bold text-stone-800 mb-3 flex items-center gap-2"><FiTag className="text-[#8d6e63]" /> Mã giảm giá</h3>

                            {!appliedPromo ? (
                                <div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={inputCode}
                                            onChange={e => setInputCode(e.target.value.toUpperCase())}
                                            placeholder="Nhập mã (Vd: UKIYO10)"
                                            className="flex-1 px-4 py-2.5 text-sm border border-stone-300 rounded-xl outline-none focus:border-black uppercase font-medium"
                                        />
                                        <button
                                            onClick={handleApplyPromo}
                                            disabled={!inputCode.trim() || checkPromoMutation.isPending}
                                            className="px-5 py-2.5 bg-stone-800 text-white text-sm font-bold rounded-xl hover:bg-black disabled:opacity-50 transition-colors w-[100px] flex items-center justify-center"
                                        >
                                            {checkPromoMutation.isPending ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> : 'Áp dụng'}
                                        </button>
                                    </div>
                                    {promoError && <p className="text-rose-500 text-[11px] mt-2 font-medium">{promoError}</p>}
                                </div>
                            ) : (
                                <div className="flex items-center justify-between bg-green-50 border border-green-200 px-4 py-3 rounded-xl">
                                    <div className="flex items-center gap-2 text-green-700">
                                        <FiCheckCircle size={18} />
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold uppercase">{appliedPromo.code}</span>
                                            <span className="text-[11px] font-medium mt-0.5">{appliedPromo.message}</span>
                                        </div>
                                    </div>
                                    <button onClick={handleRemovePromo} className="text-rose-400 hover:text-rose-600 text-xs font-bold underline shrink-0 ml-2">Gỡ bỏ</button>
                                </div>
                            )}
                        </div>

                        <div className="p-6">
                            <div className="space-y-4 text-sm mb-6">
                                <div className="flex justify-between items-center text-stone-600">
                                    <span>Tạm tính</span>
                                    <span className="font-bold text-stone-800">{formatPrice(subtotal)}</span>
                                </div>
                                {appliedPromo && (
                                    <div className="flex justify-between items-center text-green-600 font-medium">
                                        <span>Khuyến mãi ({appliedPromo.code})</span>
                                        <span>-{formatPrice(discountAmount)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-stone-200 border-dashed">
                                <div className="flex justify-between items-end mb-6">
                                    <span className="font-bold text-stone-800 text-base">Tổng thanh toán</span>
                                    <span className="font-bold text-2xl text-[#8d6e63]">{formatPrice(totalPrice)}</span>
                                </div>
                                <button
                                    onClick={onConfirm}
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-black text-white font-bold text-base rounded-xl hover:bg-stone-800 disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg transition-all"
                                >
                                    {isSubmitting ? (
                                        <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> Đang xử lý...</>
                                    ) : (
                                        'Xác nhận Đặt lịch'
                                    )}
                                </button>
                                <p className="text-[11px] text-stone-400 text-center mt-4">Bằng việc xác nhận, bạn đồng ý với các Điều khoản & Chính sách hủy lịch của Ukiyo Spa.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}