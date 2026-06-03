import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import {
    FiCalendar, FiClock, FiUser, FiInfo, FiChevronLeft, FiChevronRight,
    FiLayers, FiX, FiCreditCard, FiTrash2, FiDollarSign, FiSmartphone, FiTag
} from 'react-icons/fi';
import { getMyHistoryApi, simulatePaymentApi, cancelBookingApi, type CustomerPaymentPayload } from '../../services/clientApi';
import { useToast } from '../../contexts/ToastContext';
import type { Booking } from '../../types/booking';

export default function BookingHistory() {
    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const toast = useToast();
    const queryClient = useQueryClient();

    // State quản lý Modals
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [payingBooking, setPayingBooking] = useState<Booking | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CREDIT_CARD' | 'BANK_TRANSFER'>('CREDIT_CARD');

    // FETCH LỊCH SỬ
    const { data, isLoading, isError, isFetching } = useQuery({
        queryKey: ['clientBookingHistory', page, pageSize],
        queryFn: () => getMyHistoryApi(page, pageSize),
        placeholderData: keepPreviousData,
    });

    const bookings: Booking[] = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;

    // MUTATION: THANH TOÁN
    const paymentMutation = useMutation({
        mutationFn: (payload: CustomerPaymentPayload) => simulatePaymentApi(payload),
        onSuccess: (message) => {
            toast.success(message || 'Thanh toán thành công!');
            queryClient.invalidateQueries({ queryKey: ['clientBookingHistory'] });
            setPayingBooking(null);
            setSelectedBooking(null);
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Có lỗi xảy ra khi thanh toán.');
        }
    });

    // BỔ SUNG MUTATION: HỦY ĐƠN HÀNG
    const cancelMutation = useMutation({
        mutationFn: (bookingId: number) => cancelBookingApi(bookingId),
        onSuccess: () => {
            toast.success('Đã hủy lịch hẹn thành công!');
            queryClient.invalidateQueries({ queryKey: ['clientBookingHistory'] });
            setSelectedBooking(null); // Đóng modal nếu đang mở
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Không thể hủy lịch hẹn lúc này.');
        }
    });

    // HANDLERS
    const handleOpenPaymentModal = (e: React.MouseEvent, booking: Booking) => {
        e.stopPropagation();
        setSelectedBooking(null);
        setPayingBooking(booking);
        setPaymentMethod('CREDIT_CARD');
    };

    const handleConfirmPayment = () => {
        if (payingBooking) {
            paymentMutation.mutate({
                bookingId: payingBooking.id,
                paymentMethod: paymentMethod
            });
        }
    };

    // BỔ SUNG LOGIC HỦY ĐƠN CÓ CONFIRM
    const handleCancel = (e: React.MouseEvent, bookingId: number) => {
        e.stopPropagation();
        if (window.confirm(`Bạn có chắc chắn muốn hủy lịch hẹn #${bookingId} này không?`)) {
            cancelMutation.mutate(bookingId);
        }
    };

    const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <span className="px-2.5 py-1 bg-amber-100 text-amber-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Chờ xác nhận</span>;
            case 'CONFIRMED':
                return <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Đã xác nhận</span>;
            case 'COMPLETED':
                return <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Hoàn thành</span>;
            case 'CANCELLED':
                return <span className="px-2.5 py-1 bg-rose-100 text-rose-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Đã hủy</span>;
            case 'NO_SHOW':
                return <span className="px-2.5 py-1 bg-stone-200 text-stone-600 rounded-md text-[10px] font-bold uppercase tracking-wider">Không đến</span>;
            default:
                return <span className="px-2.5 py-1 bg-stone-100 text-stone-600 rounded-md text-[10px] font-bold">{status}</span>;
        }
    };

    // COMPONENT: NÚT THAO TÁC
    const ActionButtons = ({ booking }: { booking: Booking }) => {
        if (booking.status === 'COMPLETED' || booking.status === 'CANCELLED' || booking.status === 'NO_SHOW') return null;

        const isCanceling = cancelMutation.isPending && cancelMutation.variables === booking.id;

        return (
            <div className="flex items-center justify-end gap-2 mt-2 md:mt-0">
                {/* HIỂN THỊ NÚT HỦY KHI STATUS LÀ PENDING HOẶC CONFIRMED */}
                {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && (
                    <button
                        onClick={(e) => handleCancel(e, booking.id)}
                        disabled={isCanceling}
                        className="px-4 py-2 bg-white border border-rose-200 text-rose-600 text-xs font-bold rounded-lg hover:bg-rose-50 transition-colors shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                    >
                        {isCanceling ? (
                            <><div className="animate-spin rounded-full h-3 w-3 border-b-2 border-rose-600"></div> Đang hủy...</>
                        ) : (
                            <><FiTrash2 size={14} /> Hủy đơn</>
                        )}
                    </button>
                )}

                {booking.status === 'CONFIRMED' && (
                    <button
                        onClick={(e) => handleOpenPaymentModal(e, booking)}
                        className="px-4 py-2 bg-green-600 border border-transparent text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors shadow-sm flex items-center gap-1.5"
                    >
                        <FiCreditCard size={14} /> Thanh toán
                    </button>
                )}
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="p-6 h-full flex flex-col items-center justify-center text-stone-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8d6e63] mb-4"></div>
                <p>Đang tải lịch sử đặt lịch...</p>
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
                <h2 className="text-2xl font-serif text-stone-800">Lịch sử đặt lịch</h2>
                {totalElements > 0 && (
                    <span className="text-sm font-medium text-stone-500">Tổng cộng: {totalElements} đơn</span>
                )}
            </div>

            {/* DANH SÁCH LỊCH SỬ */}
            <div className={`flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4 transition-opacity duration-300 ${isFetching ? 'opacity-50' : 'opacity-100'}`}>
                {bookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-stone-400">
                        <FiCalendar size={40} className="mb-3 opacity-20" />
                        <p>Bạn chưa có lịch hẹn nào.</p>
                    </div>
                ) : (
                    bookings.map((booking) => (
                        <div
                            key={booking.id}
                            onClick={() => setSelectedBooking(booking)}
                            className="bg-white border border-stone-200 rounded-2xl shadow-sm transition-all hover:shadow-md hover:border-stone-300 overflow-hidden cursor-pointer"
                        >
                            <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                {/* Trái */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-stone-800 text-base">Mã đơn: #{booking.id}</span>
                                        {getStatusBadge(booking.status)}
                                    </div>
                                    <div className="flex items-center gap-4 text-[13px] text-stone-500 font-medium">
                                        <span className="flex items-center gap-1.5 text-stone-600">
                                            <FiCalendar className="text-[#8d6e63]" />
                                            {new Date(booking.bookingDate).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <FiLayers className="text-[#8d6e63]" /> {booking.details.length} dịch vụ
                                        </span>
                                        {/* Tag khuyến mãi nếu có */}
                                        {booking.promotionCode && (
                                            <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-0.5 rounded">
                                                <FiTag size={12} /> {booking.promotionCode}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {/* Phải */}
                                <div className="flex flex-col items-start md:items-end justify-between gap-3 border-t md:border-t-0 border-stone-100 pt-3 md:pt-0">
                                    <span className="font-bold text-lg text-stone-900">{formatPrice(booking.totalPrice)}</span>
                                    <ActionButtons booking={booking} />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* PHÂN TRANG */}
            {totalPages > 0 && (
                <div className="mt-auto pt-5 shrink-0 flex justify-center items-center gap-4 border-t border-stone-100 bg-white">
                    <button
                        onClick={() => setPage(p => Math.max(0, p - 1))}
                        disabled={page === 0 || isFetching}
                        className="p-2.5 rounded-full bg-white border border-stone-200 hover:bg-stone-50 disabled:opacity-30 transition-colors shadow-sm"
                    >
                        <FiChevronLeft size={18} className="text-stone-600" />
                    </button>
                    <span className="text-sm font-bold text-stone-600 bg-stone-50 px-4 py-2 border border-stone-200 rounded-lg shadow-sm">
                        Trang {page + 1} / {totalPages}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                        disabled={page >= totalPages - 1 || isFetching}
                        className="p-2.5 rounded-full bg-white border border-stone-200 hover:bg-stone-50 disabled:opacity-30 transition-colors shadow-sm"
                    >
                        <FiChevronRight size={18} className="text-stone-600" />
                    </button>
                </div>
            )}

            {/* MODAL 1: XEM CHI TIẾT */}
            {selectedBooking && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedBooking(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>

                        <div className="p-5 border-b border-stone-100 flex items-center justify-between shrink-0 bg-stone-50/50">
                            <div>
                                <h3 className="text-lg font-bold text-stone-800">Chi tiết đơn đặt lịch</h3>
                                <p className="text-xs font-medium text-stone-500 mt-1">Mã đơn: #{selectedBooking.id}</p>
                            </div>
                            <button onClick={() => setSelectedBooking(null)} className="p-2 rounded-full hover:bg-stone-200 transition-colors text-stone-500"><FiX size={20} /></button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-100 border-dashed">
                                <span className="text-sm font-medium text-stone-500 flex items-center gap-2"><FiCalendar className="text-[#8d6e63]" /> Ngày hẹn</span>
                                <span className="text-sm font-bold text-stone-800">{new Date(selectedBooking.bookingDate).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
                            </div>

                            <h4 className="text-[11px] font-bold text-stone-400 uppercase tracking-widest mb-4">Danh sách dịch vụ</h4>
                            <div className="space-y-4">
                                {selectedBooking.details.map((detail) => (
                                    <div key={detail.id} className="flex justify-between items-start pb-4 border-b border-stone-100 last:border-0 last:pb-0">
                                        <div className="pr-4">
                                            <h3 className="font-bold text-stone-800 text-[14px]">{detail.serviceName}</h3>
                                            <p className="text-xs text-stone-500 font-medium mt-1">{detail.optionName}</p>
                                            <div className="flex items-center gap-3 mt-2.5">
                                                <span className="text-[11px] font-bold text-stone-700 bg-stone-100 border border-stone-200 px-2 py-1 rounded flex items-center gap-1.5"><FiClock className="text-[#8d6e63]" size={12} /> {detail.startTime.substring(0, 5)} {detail.endTime ? `- ${detail.endTime.substring(0, 5)}` : ''}</span>
                                                <span className="text-[11px] font-medium text-stone-600 flex items-center gap-1.5"><FiUser className="text-[#8d6e63]" size={12} /> {detail.staffName || 'Spa tự sắp xếp'}</span>
                                            </div>
                                        </div>
                                        <span className="font-bold text-stone-800 text-sm whitespace-nowrap">{formatPrice(detail.price)}</span>
                                    </div>
                                ))}
                            </div>

                            {selectedBooking.notes && (
                                <div className="mt-6 p-4 bg-amber-50/50 border border-amber-100 rounded-xl text-[13px] text-stone-700 flex items-start gap-2">
                                    <FiInfo className="text-amber-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-bold text-stone-800 mb-1">Ghi chú của bạn:</p>
                                        <p>{selectedBooking.notes}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer với Tạm tính, Khuyến mãi & Tổng thanh toán */}
                        <div className="p-5 bg-stone-50/80 border-t border-stone-200 flex flex-col gap-4 shrink-0">

                            {/* Khu vực tính toán tiền */}
                            <div className="space-y-2 text-sm mb-1">
                                <div className="flex justify-between items-center text-stone-600">
                                    <span>Tạm tính</span>
                                    <span className="font-bold text-stone-800">
                                        {formatPrice(selectedBooking.details.reduce((sum, d) => sum + d.price, 0))}
                                    </span>
                                </div>
                                {selectedBooking.discountApplied && selectedBooking.discountApplied > 0 && (
                                    <div className="flex justify-between items-center text-green-600 font-medium">
                                        <span className="flex items-center gap-1.5"><FiTag /> Khuyến mãi ({selectedBooking.promotionCode})</span>
                                        <span>-{formatPrice(selectedBooking.discountApplied)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-center border-t border-stone-200/60 border-dashed pt-4">
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-stone-500 uppercase">Tổng thanh toán</span>
                                    <div className="mt-1">{getStatusBadge(selectedBooking.status)}</div>
                                </div>
                                <span className="font-bold text-2xl text-[#8d6e63]">{formatPrice(selectedBooking.totalPrice)}</span>
                            </div>

                            {(selectedBooking.status === 'PENDING' || selectedBooking.status === 'CONFIRMED') && (
                                <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200/60 border-dashed">
                                    <ActionButtons booking={selectedBooking} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: THANH TOÁN (CHECKOUT) */}
            {payingBooking && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setPayingBooking(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>

                        <div className="p-5 border-b border-stone-100 flex items-center justify-between shrink-0 bg-stone-50/50">
                            <div>
                                <h3 className="text-lg font-bold text-stone-800">Thanh toán đặt lịch</h3>
                                <p className="text-xs font-medium text-stone-500 mt-1">Mã đơn: #{payingBooking.id}</p>
                            </div>
                            <button onClick={() => setPayingBooking(null)} className="p-2 rounded-full hover:bg-stone-200 transition-colors text-stone-500"><FiX size={20} /></button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                            {/* Review Bill Mini có hiển thị Khuyến mãi */}
                            <div className="bg-stone-50 rounded-xl p-4 mb-6 border border-stone-100">
                                <p className="text-xs font-bold text-stone-500 mb-3 flex items-center gap-2"><FiCalendar /> Tóm tắt dịch vụ</p>
                                <div className="space-y-3">
                                    {payingBooking.details.map(d => (
                                        <div key={d.id} className="flex justify-between text-sm">
                                            <span className="text-stone-700 font-medium line-clamp-1 pr-4">{d.serviceName}</span>
                                            <span className="font-bold text-stone-800">{formatPrice(d.price)}</span>
                                        </div>
                                    ))}
                                </div>
                                {payingBooking.discountApplied && payingBooking.discountApplied > 0 && (
                                    <div className="flex justify-between text-sm mt-3 pt-3 border-t border-stone-200 border-dashed text-green-600 font-medium">
                                        <span className="flex items-center gap-1.5"><FiTag /> Khuyến mãi ({payingBooking.promotionCode})</span>
                                        <span>-{formatPrice(payingBooking.discountApplied)}</span>
                                    </div>
                                )}
                            </div>

                            <h4 className="text-[11px] font-bold text-stone-400 uppercase tracking-widest mb-4">Phương thức thanh toán</h4>
                            <div className="space-y-3">
                                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${paymentMethod === 'CREDIT_CARD' ? 'border-green-500 bg-green-50/30' : 'border-stone-200 hover:border-stone-300'}`}>
                                    <input type="radio" name="payment" value="CREDIT_CARD" checked={paymentMethod === 'CREDIT_CARD'} onChange={() => setPaymentMethod('CREDIT_CARD')} className="hidden" />
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'CREDIT_CARD' ? 'border-green-500' : 'border-stone-300'}`}>
                                        {paymentMethod === 'CREDIT_CARD' && <div className="w-2 h-2 rounded-full bg-green-500"></div>}
                                    </div>
                                    <FiCreditCard className={paymentMethod === 'CREDIT_CARD' ? 'text-green-600' : 'text-stone-500'} size={20} />
                                    <span className={`font-bold text-sm ${paymentMethod === 'CREDIT_CARD' ? 'text-green-700' : 'text-stone-700'}`}>Thẻ Tín dụng / Ghi nợ</span>
                                </label>

                                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${paymentMethod === 'BANK_TRANSFER' ? 'border-green-500 bg-green-50/30' : 'border-stone-200 hover:border-stone-300'}`}>
                                    <input type="radio" name="payment" value="BANK_TRANSFER" checked={paymentMethod === 'BANK_TRANSFER'} onChange={() => setPaymentMethod('BANK_TRANSFER')} className="hidden" />
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'BANK_TRANSFER' ? 'border-green-500' : 'border-stone-300'}`}>
                                        {paymentMethod === 'BANK_TRANSFER' && <div className="w-2 h-2 rounded-full bg-green-500"></div>}
                                    </div>
                                    <FiSmartphone className={paymentMethod === 'BANK_TRANSFER' ? 'text-green-600' : 'text-stone-500'} size={20} />
                                    <span className={`font-bold text-sm ${paymentMethod === 'BANK_TRANSFER' ? 'text-green-700' : 'text-stone-700'}`}>Ví điện tử / Chuyển khoản</span>
                                </label>

                                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${paymentMethod === 'CASH' ? 'border-green-500 bg-green-50/30' : 'border-stone-200 hover:border-stone-300'}`}>
                                    <input type="radio" name="payment" value="CASH" checked={paymentMethod === 'CASH'} onChange={() => setPaymentMethod('CASH')} className="hidden" />
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'CASH' ? 'border-green-500' : 'border-stone-300'}`}>
                                        {paymentMethod === 'CASH' && <div className="w-2 h-2 rounded-full bg-green-500"></div>}
                                    </div>
                                    <FiDollarSign className={paymentMethod === 'CASH' ? 'text-green-600' : 'text-stone-500'} size={20} />
                                    <span className={`font-bold text-sm ${paymentMethod === 'CASH' ? 'text-green-700' : 'text-stone-700'}`}>Thanh toán tại quầy</span>
                                </label>
                            </div>
                        </div>

                        <div className="p-5 bg-stone-50/80 border-t border-stone-200 flex flex-col gap-4 shrink-0">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-sm font-bold text-stone-600 uppercase">Cần thanh toán</span>
                                <span className="font-bold text-2xl text-stone-900">{formatPrice(payingBooking.totalPrice)}</span>
                            </div>
                            <button
                                onClick={handleConfirmPayment}
                                disabled={paymentMutation.isPending}
                                className="w-full py-4 bg-green-600 text-white font-bold text-base rounded-xl hover:bg-green-700 disabled:opacity-50 transition-colors shadow-lg shadow-green-600/20 flex justify-center items-center gap-2"
                            >
                                {paymentMutation.isPending ? (
                                    <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> Đang xử lý...</>
                                ) : (
                                    'Xác nhận thanh toán'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}