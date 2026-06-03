import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiUsers, FiLock, FiUnlock, FiMail, FiPhone } from 'react-icons/fi';
import type { Customer, PageResponse } from '../../../types';
import { fetchAdminCustomers, toggleAdminCustomerStatus } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import CustomerFormModal from './components/CustomerFormModal';
import Pagination from '../../../components/Admin/Pagination'; // Tích hợp Phân trang

export default function ManageCustomers() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

    const { data, isLoading, isError } = useQuery<PageResponse<Customer>>({
        queryKey: ['adminCustomers', page, pageSize],
        queryFn: () => fetchAdminCustomers(page, pageSize),
        placeholderData: (prev) => prev,
    });

    const customers = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    // Dòng đệm chống nhảy bảng
    const emptyRows = Math.max(0, pageSize - customers.length);

    const toggleMutation = useMutation({
        mutationFn: toggleAdminCustomerStatus,
        onSuccess: () => {
            toast.success('Đã cập nhật trạng thái khách hàng!');
            queryClient.invalidateQueries({ queryKey: ['adminCustomers'] });
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi thao tác')
    });

    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">

                {/* HEADER CARD */}
                <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiUsers className="text-[#8d6e63]" /> Quản lý Khách hàng
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Danh sách khách hàng đăng ký và sử dụng dịch vụ</p>
                    </div>
                    {hasAuthority('CUSTOMER_CREATE') && (
                        <button onClick={() => { setEditingCustomer(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm">
                            <FiPlus /> Thêm khách hàng
                        </button>
                    )}
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3 w-1/3">Họ và Tên</th>
                                <th className="px-6 py-3 w-1/3">Thông tin liên hệ</th>
                                <th className="px-6 py-3 w-32 text-center">Trạng thái</th>
                                <th className="px-6 py-3 w-28 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu. Vui lòng thử lại!</td></tr>
                            ) : customers.length === 0 ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500 italic">Chưa có khách hàng nào.</td></tr>
                            ) : (
                                <>
                                    {customers.map((cus) => (
                                        <tr key={cus.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{cus.id}</td>
                                            <td className="px-6 py-3">
                                                <div className="font-bold text-stone-900 text-base">{cus.lastName} {cus.firstName}</div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex flex-col gap-1 text-xs text-stone-500">
                                                    <span className="flex items-center gap-1.5"><FiPhone className="text-stone-400" /> {cus.phone}</span>
                                                    <span className="flex items-center gap-1.5"><FiMail className="text-stone-400" /> {cus.email}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                {/* Giả sử model có field isActive (nếu backend chưa có bạn báo tôi nhé, tôi mặc định true) */}
                                                <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${cus.isActive ?? true
                                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                    : 'bg-stone-100 text-stone-500 border-stone-300'
                                                    }`}>
                                                    {cus.isActive ?? true ? 'Hoạt động' : 'Đã khóa'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasAuthority('CUSTOMER_UPDATE') && (
                                                        <button onClick={() => { setEditingCustomer(cus); setIsModalOpen(true); }} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors" title="Sửa hồ sơ">
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                    )}
                                                    {hasAuthority('CUSTOMER_DELETE') && (
                                                        <button onClick={() => toggleMutation.mutate(cus.id)} className={`p-1.5 rounded transition-colors ${cus.isActive ?? true ? 'text-rose-500 hover:bg-rose-50' : 'text-stone-400 hover:bg-stone-100'}`} title={cus.isActive ?? true ? "Khóa tài khoản" : "Mở khóa"}>
                                                            {cus.isActive ?? true ? <FiLock size={16} /> : <FiUnlock size={16} />}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {/* Dòng đệm */}
                                    {emptyRows > 0 && Array.from({ length: emptyRows }).map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-[76px]"><td colSpan={5}></td></tr>
                                    ))}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* TÍCH HỢP PHÂN TRANG */}
                <Pagination
                    page={page}
                    totalPages={totalPages}
                    totalElements={totalElements}
                    isLast={isLast}
                    itemName="khách hàng"
                    onPageChange={setPage}
                />
            </div>

            <CustomerFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editingCustomer={editingCustomer} />
        </div>
    );
}