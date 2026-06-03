import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { FiCalendar, FiClock, FiChevronLeft, FiChevronRight, FiCreditCard, FiSmartphone, FiDollarSign, FiHash, FiCheckCircle } from 'react-icons/fi';
import { getMyPaymentHistoryApi } from '../../services/clientApi';
import type { Payment, PaymentMethod } from '../../types/payment'; // Đổi đường dẫn type nếu cần

export default function PaymentHistory() {
    const [page, setPage] = useState(0);
    const [pageSize] = useState(6);

    const { data, isLoading, isError, isFetching } = useQuery({
        queryKey: ['clientPaymentHistory', page, pageSize],
        queryFn: () => getMyPaymentHistoryApi(page, pageSize),
        placeholderData: keepPreviousData,
    });

    const payments: Payment[] = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;

    const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        return {
            date: date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
            time: date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        };
    };

    const getPaymentMethodUI = (method: PaymentMethod) => {
        switch (method) {
            case 'CREDIT_CARD':
                return { icon: <FiCreditCard />, label: 'Thẻ tín dụng', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' };
            case 'BANK_TRANSFER':
                return { icon: <FiSmartphone />, label: 'Chuyển khoản', color: 'text-purple-600', bg: 'bg-purple-50 border-purple-100' };
            case 'CASH':
                return { icon: <FiDollarSign />, label: 'Tiền mặt', color: 'text-green-600', bg: 'bg-green-50 border-green-100' };
            default:
                return { icon: <FiDollarSign />, label: method, color: 'text-stone-600', bg: 'bg-stone-50 border-stone-200' };
        }
    };

    if (isLoading) {
        return (
            <div className="p-6 h-full flex flex-col items-center justify-center text-stone-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8d6e63] mb-4"></div>
                <p>Đang tải lịch sử thanh toán...</p>
            </div>
        );
    }

    if (isError) {
        return <div className="p-6 h-full flex items-center justify-center text-rose-500">Có lỗi xảy ra khi tải dữ liệu!</div>;
    }

    return (
        <div className="p-6 h-full flex flex-col relative">

            {/* HEADER */}
            <div className="flex justify-between items-end mb-6 pb-3 border-b border-stone-100 shrink-0">
                <h2 className="text-2xl font-serif text-stone-800">Lịch sử thanh toán</h2>
                {totalElements > 0 && (
                    <span className="text-sm font-medium text-stone-500">Tổng cộng: {totalElements} giao dịch</span>
                )}
            </div>

            {/* DANH SÁCH GIAO DỊCH */}
            <div className={`flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4 transition-opacity duration-300 ${isFetching ? 'opacity-50' : 'opacity-100'}`}>
                {payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-stone-400">
                        <FiDollarSign size={40} className="mb-3 opacity-20" />
                        <p>Bạn chưa có giao dịch thanh toán nào.</p>
                    </div>
                ) : (
                    payments.map((payment) => {
                        const methodUI = getPaymentMethodUI(payment.paymentMethod);
                        const dateTime = formatDateTime(payment.createdAt);

                        return (
                            <div key={payment.id} className="bg-white border border-stone-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                                <div className="p-5 flex flex-col md:flex-row justify-between md:items-center gap-4">

                                    {/* Trái: Thông tin giao dịch */}
                                    <div className="flex gap-4 items-center">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 border ${methodUI.bg} ${methodUI.color}`}>
                                            {methodUI.icon}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-stone-800 text-base">Thanh toán đặt lịch</span>
                                                <span className="px-2 py-0.5 bg-stone-100 text-stone-600 rounded text-[10px] font-bold uppercase flex items-center gap-1 border border-stone-200">
                                                    <FiHash size={10} /> Đơn #{payment.bookingId}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3 text-xs font-medium text-stone-500">
                                                <span className="flex items-center gap-1"><FiCalendar className="text-[#8d6e63]" /> {dateTime.date}</span>
                                                <span className="flex items-center gap-1"><FiClock className="text-[#8d6e63]" /> {dateTime.time}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Phải: Số tiền & Phương thức */}
                                    <div className="flex flex-row md:flex-col justify-between items-center md:items-end gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-stone-100">
                                        <div className="flex items-center gap-1.5 text-green-600 font-bold text-lg">
                                            <FiCheckCircle size={16} /> {formatPrice(payment.amount)}
                                        </div>
                                        <span className={`text-[11px] font-bold uppercase tracking-wider ${methodUI.color}`}>
                                            {methodUI.label}
                                        </span>
                                    </div>

                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* PHÂN TRANG */}
            {totalPages > 0 && (
                <div className="mt-auto pt-5 shrink-0 flex justify-center items-center gap-4 border-t border-stone-100 bg-white">
                    <button
                        onClick={() => setPage(p => Math.max(0, p - 1))}
                        disabled={page === 0 || isFetching}
                        className="p-2.5 rounded-full bg-white border border-stone-200 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                        <FiChevronLeft size={18} className="text-stone-600" />
                    </button>
                    <span className="text-sm font-bold text-stone-600 bg-stone-50 px-4 py-2 border border-stone-200 rounded-lg shadow-sm">
                        Trang {page + 1} / {totalPages}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                        disabled={page >= totalPages - 1 || isFetching}
                        className="p-2.5 rounded-full bg-white border border-stone-200 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                        <FiChevronRight size={18} className="text-stone-600" />
                    </button>
                </div>
            )}
        </div>
    );
}