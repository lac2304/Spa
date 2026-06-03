import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiUsers, FiLock, FiUnlock, FiPhone, FiImage } from 'react-icons/fi';
import type { Staff, PageResponse } from '../../../types';
import { fetchAdminStaffs, toggleAdminStaffStatus } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import StaffFormModal from './components/StaffFormModal';
import Pagination from '../../../components/Admin/Pagination';
import noImageFallback from '../../../assets/images/no-image.svg';

export default function ManageStaffs() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

    const { data, isLoading, isError } = useQuery<PageResponse<Staff>>({
        queryKey: ['adminStaffs', page, pageSize],
        queryFn: () => fetchAdminStaffs(page, pageSize),
        placeholderData: (prev: any) => prev,
    });

    const staffs = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = Math.max(0, pageSize - staffs.length);

    const toggleMutation = useMutation({
        mutationFn: toggleAdminStaffStatus,
        onSuccess: () => {
            toast.success('Đã cập nhật trạng thái nhân viên!');
            queryClient.invalidateQueries({ queryKey: ['adminStaffs'] });
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi thao tác')
    });

    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden text-left">
                <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiUsers className="text-[#8d6e63]" /> Đội ngũ Kỹ thuật viên
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Quản lý thông tin và hình ảnh nhân sự</p>
                    </div>
                    {hasAuthority('STAFF_CREATE') && (
                        <button
                            onClick={() => { setEditingStaff(null); setIsModalOpen(true); }}
                            className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm"
                        >
                            <FiPlus /> Thêm kỹ thuật viên
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3 w-1/3">Ảnh & Họ tên</th>
                                <th className="px-6 py-3 w-1/3">Thông tin liên hệ</th>
                                <th className="px-6 py-3 w-32 text-center">Trạng thái</th>
                                <th className="px-6 py-3 w-28 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu.</td></tr>
                            ) : staffs.length === 0 ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500 italic">Chưa có nhân viên nào.</td></tr>
                            ) : (
                                <>
                                    {staffs.map((s) => (
                                        <tr key={s.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{s.id}</td>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full border border-stone-200 overflow-hidden shrink-0 bg-stone-100 flex items-center justify-center">
                                                        {s.image ? (
                                                            <img src={s.image} alt={s.fullName} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = noImageFallback; }} />
                                                        ) : (
                                                            <FiImage className="text-stone-300" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-stone-900 text-base">{s.fullName}</div>
                                                        <div className="text-[10px] text-[#8d6e63] font-bold uppercase tracking-wider">{s.specialty || 'Kỹ thuật viên'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex flex-col gap-1 text-xs text-stone-500">
                                                    <span className="flex items-center gap-1.5"><FiPhone size={12} className="text-stone-400" /> {s.phone}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${s.isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-stone-100 text-stone-500 border-stone-300'}`}>
                                                    {s.isActive ? 'Đang làm việc' : 'Nghỉ việc'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasAuthority('STAFF_UPDATE') && (
                                                        <button onClick={() => { setEditingStaff(s); setIsModalOpen(true); }} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors" title="Sửa thông tin"><FiEdit2 size={16} /></button>
                                                    )}
                                                    {hasAuthority('STAFF_DELETE') && (
                                                        <button onClick={() => toggleMutation.mutate(s.id)} className={`p-1.5 rounded transition-colors ${s.isActive ? 'text-rose-500 hover:bg-rose-50' : 'text-stone-400 hover:bg-stone-100'}`} title={s.isActive ? "Cho nghỉ việc" : "Khôi phục"}>
                                                            {s.isActive ? <FiLock size={16} /> : <FiUnlock size={16} />}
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
                <Pagination page={page} totalPages={totalPages} totalElements={totalElements} isLast={isLast} itemName="nhân viên" onPageChange={setPage} />
            </div>
            <StaffFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editingStaff={editingStaff} />
        </div>
    );
}