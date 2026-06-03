import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiSettings, FiLock, FiUnlock, FiShield } from 'react-icons/fi';
import type { Employee, PageResponse } from '../../../types';
import { fetchAdminEmployees, toggleAdminEmployeeStatus } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import EmployeeFormModal from './components/EmployeeFormModal';
import Pagination from '../../../components/Admin/Pagination'; // Tích hợp Phân trang dùng chung

export default function ManageAccounts() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    // Hàm kiểm tra quyền
    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    const { data, isLoading, isError } = useQuery<PageResponse<Employee>>({
        queryKey: ['adminEmployees', page, pageSize],
        queryFn: () => fetchAdminEmployees(page, pageSize),
        placeholderData: (prev) => prev,
    });

    const employees = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = Math.max(0, pageSize - employees.length);

    const toggleMutation = useMutation({
        mutationFn: toggleAdminEmployeeStatus,
        onSuccess: () => {
            toast.success('Đã cập nhật trạng thái tài khoản!');
            queryClient.invalidateQueries({ queryKey: ['adminEmployees'] });
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi thao tác')
    });

    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">

                {/* HEADER THẺ CARD */}
                <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiSettings className="text-[#8d6e63]" /> Quản trị Tài khoản
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Quản lý tài khoản đăng nhập nội bộ và phân quyền</p>
                    </div>
                    {/* Đã sửa ACCOUNT_CREATE thành EMPLOYEE_CREATE */}
                    {hasAuthority('EMPLOYEE_CREATE') && (
                        <button onClick={() => { setEditingEmployee(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm">
                            <FiPlus /> Cấp tài khoản mới
                        </button>
                    )}
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3 w-1/4">Tài khoản & Tên</th>
                                <th className="px-6 py-3 w-1/3">Quyền hạn (Roles)</th>
                                <th className="px-6 py-3 w-32 text-center">Trạng thái</th>
                                {/* Cột Thao tác được ghim cứng độ rộng */}
                                <th className="px-6 py-3 w-28 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu. Vui lòng thử lại!</td></tr>
                            ) : employees.length === 0 ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500 italic">Chưa có tài khoản nào.</td></tr>
                            ) : (
                                <>
                                    {employees.map((emp) => (
                                        <tr key={emp.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{emp.id}</td>
                                            <td className="px-6 py-3">
                                                <div className="font-bold text-stone-900">{emp.username}</div>
                                                <div className="text-xs text-stone-500 mt-0.5">{emp.fullName}</div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex gap-1.5 flex-wrap">
                                                    {emp.roles && emp.roles.length > 0 ? (
                                                        emp.roles.map((role, idx) => (
                                                            <span key={idx} className="flex items-center gap-1 bg-[#8d6e63]/10 text-[#8d6e63] px-2 py-0.5 rounded text-[10px] font-bold border border-[#8d6e63]/20 uppercase tracking-wide">
                                                                <FiShield size={10} /> {role.replace('ROLE_', '')}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-stone-400 italic text-xs">Chưa phân quyền</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${emp.isActive
                                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                    : 'bg-stone-100 text-stone-500 border-stone-300'
                                                    }`}>
                                                    {emp.isActive ? 'Hoạt động' : 'Đã khóa'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasAuthority('EMPLOYEE_UPDATE') && (
                                                        <button onClick={() => { setEditingEmployee(emp); setIsModalOpen(true); }} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors" title="Sửa tài khoản">
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                    )}
                                                    {hasAuthority('EMPLOYEE_DELETE') && adminUser?.username !== emp.username && (
                                                        <button onClick={() => toggleMutation.mutate(emp.id)} className={`p-1.5 rounded transition-colors ${emp.isActive ? 'text-rose-500 hover:bg-rose-50' : 'text-stone-400 hover:bg-stone-100'}`} title={emp.isActive ? "Khóa tài khoản" : "Mở khóa"}>
                                                            {emp.isActive ? <FiLock size={16} /> : <FiUnlock size={16} />}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {emptyRows > 0 && Array.from({ length: emptyRows }).map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-[76px]"><td colSpan={5}></td></tr>
                                    ))}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* TÍCH HỢP THANH PHÂN TRANG DÙNG CHUNG */}
                <Pagination
                    page={page}
                    totalPages={totalPages}
                    totalElements={totalElements}
                    isLast={isLast}
                    itemName="tài khoản"
                    onPageChange={setPage}
                />

            </div>

            <EmployeeFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editingEmployee={editingEmployee} />
        </div>
    );
}