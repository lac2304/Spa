import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiCalendar, FiClock, FiPhone, FiMail, FiAlertCircle, FiEdit3 } from 'react-icons/fi';
import type { Booking, BookingStatus, PageResponse } from '../../../types';
import { fetchAdminBookings, updateAdminBookingStatus } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import BookingFormModal from './components/BookingFormModal';
import Pagination from '../../../components/Admin/Pagination';

export default function ManageBookings() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

    // Lấy danh sách lịch hẹn
    const { data, isLoading, isError } = useQuery<PageResponse<Booking>>({
        queryKey: ['adminBookings', page, pageSize],
        queryFn: () => fetchAdminBookings(page, pageSize),
        placeholderData: (prev: any) => prev,
    });

    const bookings = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    // Tính toán số dòng trống cần bù vào để luôn đủ 5 dòng
    const emptyRows = bookings.length > 0 ? pageSize - bookings.length : 0;

    const statusMutation = useMutation({
        mutationFn: ({ id, status }: { id: number, status: BookingStatus }) => updateAdminBookingStatus({ id, status }),
        onSuccess: () => {
            toast.success('Đã cập nhật trạng thái lịch hẹn!');
            queryClient.invalidateQueries({ queryKey: ['adminBookings'] });
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi cập nhật trạng thái')
    });

    const handleOpenCreate = () => {
        setSelectedBooking(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (booking: Booking) => {
        setSelectedBooking(booking);
        setIsModalOpen(true);
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden text-left">

                {/* HEADER */}
                <div className="p-4 border-b border-stone-200 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiCalendar className="text-[#8d6e63]" /> Quản lý Đặt lịch
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Theo dõi và điều phối lịch hẹn sử dụng dịch vụ Spa</p>
                    </div>
                    {hasAuthority('BOOKING_CREATE') && (
                        <button onClick={handleOpenCreate} className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium">
                            <FiPlus /> Đặt lịch mới
                        </button>
                    )}
                </div>

                {/* TABLE */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase text-[11px] font-bold border-b border-stone-200">
                            <tr>
                                {/* Thêm cột ID */}
                                <th className="px-4 py-3 w-16">ID</th>
                                <th className="px-4 py-3 w-40">Khách hàng</th>
                                <th className="px-4 py-3 w-48">Liên hệ</th>
                                <th className="px-4 py-3">Dịch vụ & Nhân sự</th>
                                <th className="px-4 py-3 w-32">Ngày hẹn</th>
                                <th className="px-4 py-3 w-28 text-center">Tổng tiền</th>
                                <th className="px-4 py-3 w-36 text-center">Trạng thái</th>
                                <th className="px-4 py-3 w-20 text-center">Thao tác</th>
                            </tr>
                        </thead>

                        <tbody className="bg-white divide-y divide-stone-100">
                            {isLoading ? (
                                <tr>
                                    {/* Cập nhật colSpan=8 */}
                                    <td colSpan={8} className="px-4 py-12 text-center text-stone-500">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8d6e63] mx-auto mb-3"></div>
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : isError ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-12 text-center text-red-500 font-medium">
                                        <FiAlertCircle className="mx-auto mb-2" size={24} />
                                        Có lỗi xảy ra khi tải dữ liệu.
                                    </td>
                                </tr>
                            ) : bookings.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-12 text-center text-stone-400">Không có lịch hẹn nào.</td>
                                </tr>
                            ) : (
                                <>
                                    {bookings.map((booking) => (
                                        <tr key={booking.id} className="hover:bg-stone-50/50 h-[76px]">
                                            {/* Hiển thị ID */}
                                            <td className="px-4 py-2 font-medium text-stone-900 whitespace-nowrap">
                                                #{booking.id}
                                            </td>

                                            {/* Chỉ Tên */}
                                            <td className="px-4 py-2 whitespace-nowrap">
                                                <div className="text-sm font-bold text-stone-800 truncate" title={booking.guestName || booking.customerName || 'Khách'}>
                                                    {booking.guestName || booking.customerName || 'Khách'}
                                                </div>
                                            </td>

                                            {/* Liên hệ (Email trên, Phone dưới) */}
                                            <td className="px-4 py-2 whitespace-nowrap">
                                                <div className="text-[11px] text-stone-500 flex flex-col gap-1">
                                                    <span className="flex items-center gap-1.5 truncate" title={booking.customerEmail || 'Khách vãng lai'}>
                                                        <FiMail className="shrink-0" /> {booking.customerEmail ? <span className="font-medium text-stone-600">{booking.customerEmail}</span> : <span className="italic text-stone-400">Khách vãng lai</span>}
                                                    </span>
                                                    <span className="flex items-center gap-1.5 truncate">
                                                        <FiPhone className="shrink-0" /> <span className="font-medium text-stone-600">{booking.guestPhone || booking.customerPhone || '---'}</span>
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Dịch vụ */}
                                            <td className="px-4 py-2">
                                                <div className="space-y-1.5 max-w-[240px]">
                                                    {booking.details?.map((detail, idx) => (
                                                        <div key={idx} className="flex justify-between items-center text-[11px] border-b border-stone-50 pb-1 last:border-0 last:pb-0">
                                                            <div className="flex flex-col truncate pr-2">
                                                                <span className="font-bold text-[#8d6e63] truncate" title={detail.serviceName}>{detail.serviceName}</span>
                                                                <span className="text-[9px] text-stone-400">NV: {detail.staffName || 'Bất kỳ'}</span>
                                                            </div>
                                                            <span className="text-stone-500 font-medium whitespace-nowrap flex items-center gap-1">
                                                                <FiClock size={10} /> {detail.startTime.substring(0, 5)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>

                                            <td className="px-4 py-2 whitespace-nowrap">
                                                <div className="text-sm font-medium text-stone-600 flex items-center gap-1">
                                                    <FiCalendar className="text-[#8d6e63]" /> {booking.bookingDate}
                                                </div>
                                            </td>

                                            <td className="px-4 py-2 text-center">
                                                <div className="text-sm font-bold text-[#8d6e63]">
                                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.totalPrice)}
                                                </div>
                                                <div className="text-[10px] text-stone-400 italic mt-0.5">{booking.details?.length || 0} dịch vụ</div>
                                            </td>

                                            <td className="px-4 py-2 text-center">
                                                <select
                                                    value={booking.status}
                                                    onChange={(e) => statusMutation.mutate({ id: booking.id, status: e.target.value as BookingStatus })}
                                                    disabled={statusMutation.isPending}
                                                    className="text-[11px] font-bold uppercase tracking-wider border rounded px-2 py-1.5 outline-none focus:border-[#8d6e63] cursor-pointer"
                                                >
                                                    <option value="PENDING">Chờ xác nhận</option>
                                                    <option value="CONFIRMED">Đã xác nhận</option>
                                                    <option value="COMPLETED">Hoàn thành</option>
                                                    <option value="NO_SHOW">Không đến</option>
                                                    <option value="CANCELLED">Hủy lịch</option>
                                                </select>
                                            </td>

                                            {/* Cột thao tác */}
                                            <td className="px-4 py-2 text-center">
                                                <button onClick={() => handleOpenEdit(booking)} className="text-stone-400 hover:text-[#8d6e63] transition-colors p-1" title="Chỉnh sửa">
                                                    <FiEdit3 size={18} className="mx-auto" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}

                                    {/* Chèn dòng trống colspan 8 */}
                                    {emptyRows > 0 && Array.from({ length: emptyRows }).map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-[76px]"><td colSpan={8}></td></tr>
                                    ))}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                {!isLoading && !isError && (
                    <Pagination page={page} totalPages={totalPages} totalElements={totalElements} isLast={isLast} itemName="lịch hẹn" onPageChange={setPage} />
                )}
            </div>

            <BookingFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                booking={selectedBooking}
            />
        </div>
    );
}