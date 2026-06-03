import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiDollarSign, FiCreditCard, FiClock } from 'react-icons/fi';
import type { Payment, PaymentMethod, PaymentStatus, PageResponse } from '../../../types';
import { fetchAdminPayments } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import Pagination from '../../../components/Admin/Pagination';
import PaymentFormModal from './components/PaymentFormModal';

export default function ManagePayments() {
    const { adminUser } = useAuth();
    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data, isLoading, isError } = useQuery<PageResponse<Payment>>({
        queryKey: ['adminPayments', page, pageSize],
        queryFn: () => fetchAdminPayments(page, pageSize),
        placeholderData: (prev) => prev,
    });

    const payments = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = Math.max(0, pageSize - payments.length);

    // Helper hiển thị Method
    const renderMethod = (method: PaymentMethod) => {
        switch (method) {
            case 'CASH': return 'Tiền mặt';
            case 'CREDIT_CARD': return 'Thẻ tín dụng';
            case 'BANK_TRANSFER': return 'Chuyển khoản';
            default: return method;
        }
    };

    // Helper hiển thị Status Badge
    const renderStatus = (status: PaymentStatus) => {
        const base = "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border tracking-wider";
        switch (status) {
            case 'COMPLETED': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>Hoàn thành</span>;
            case 'PENDING': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>Chờ xử lý</span>;
            case 'FAILED': return <span className={`${base} bg-rose-50 text-rose-600 border-rose-200`}>Thất bại</span>;
            case 'REFUNDED': return <span className={`${base} bg-stone-100 text-stone-500 border-stone-300`}>Đã hoàn tiền</span>;
            default: return null;
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden text-left">
                <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiDollarSign className="text-[#8d6e63]" /> Nhật ký Thanh toán
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Theo dõi lịch sử giao dịch và doanh thu</p>
                    </div>
                    {hasAuthority('BOOKING_UPDATE') && (
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm">
                            <FiDollarSign /> Xử lý thanh toán
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3">Mã lịch hẹn</th>
                                <th className="px-6 py-3">Số tiền</th>
                                <th className="px-6 py-3">Phương thức</th>
                                <th className="px-6 py-3">Trạng thái</th>
                                <th className="px-6 py-3">Ngày tạo</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={6} className="h-[380px] text-center">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={6} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu giao dịch.</td></tr>
                            ) : payments.length === 0 ? (
                                <tr><td colSpan={6} className="h-[380px] text-center italic">Chưa có giao dịch nào được ghi nhận.</td></tr>
                            ) : (
                                <>
                                    {payments.map((p) => (
                                        <tr key={p.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{p.id}</td>
                                            <td className="px-6 py-3 font-bold text-[#8d6e63]">Booking #{p.bookingId}</td>
                                            <td className="px-6 py-3 font-bold text-stone-800">{p.amount.toLocaleString('vi-VN')}đ</td>
                                            <td className="px-6 py-3 flex items-center gap-2 mt-5">
                                                <FiCreditCard className="text-stone-400" /> {renderMethod(p.paymentMethod)}
                                            </td>
                                            <td className="px-6 py-3">{renderStatus(p.status)}</td>
                                            <td className="px-6 py-3 text-stone-500">
                                                <div className="flex items-center gap-1.5"><FiClock size={12} /> {new Date(p.createdAt).toLocaleString('vi-VN')}</div>
                                            </td>
                                        </tr>
                                    ))}
                                    {emptyRows > 0 && Array.from({ length: emptyRows }).map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-[76px]"><td colSpan={6}></td></tr>
                                    ))}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination page={page} totalPages={totalPages} totalElements={totalElements} isLast={isLast} itemName="giao dịch" onPageChange={setPage} />
            </div>

            <PaymentFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
}