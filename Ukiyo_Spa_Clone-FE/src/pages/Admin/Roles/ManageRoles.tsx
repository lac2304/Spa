import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiShield, FiKey, FiTrash2 } from 'react-icons/fi';
import type { PageResponse } from '../../../types';
import { deleteAdminRole, fetchAdminRoles } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import RoleFormModal from './components/RoleFormModal';
import Pagination from '../../../components/Admin/Pagination';
import { useToast } from '../../../contexts/ToastContext';
import ConfirmModal from '../../../components/Admin/ConfirmModal';

export default function ManageRoles() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<any | null>(null);

    // State cho Modal Xác nhận xóa
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [roleToDelete, setRoleToDelete] = useState<{ id: number, name: string } | null>(null);

    const { data, isLoading, isError } = useQuery<PageResponse<any>>({
        queryKey: ['adminRoles', page, pageSize],
        queryFn: () => fetchAdminRoles(page, pageSize),
        placeholderData: (prev) => prev,
    });

    const roles = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    // Dòng đệm chống nhảy bảng
    const emptyRows = Math.max(0, pageSize - roles.length);

    const deleteMutation = useMutation({
        mutationFn: deleteAdminRole,
        onSuccess: () => {
            toast.success('Đã xóa vai trò thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
            setIsConfirmOpen(false); // Đóng modal sau khi xóa xong
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Lỗi hệ thống, không thể xóa!');
            setIsConfirmOpen(false);
        }
    });

    // Hàm mở modal xác nhận
    const openDeleteConfirm = (id: number, name: string) => {
        setRoleToDelete({ id, name });
        setIsConfirmOpen(true);
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">

                {/* HEADER CARD */}
                <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiShield className="text-[#8d6e63]" /> Phân Quyền Hệ Thống
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Quản lý các nhóm vai trò và quyền hạn truy cập của nhân sự</p>
                    </div>
                    {hasAuthority('EMPLOYEE_CREATE') && (
                        <button onClick={() => { setEditingRole(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm">
                            <FiPlus /> Tạo Vai trò mới
                        </button>
                    )}
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3 w-1/4">Mã Vai trò</th>
                                <th className="px-6 py-3 w-1/3">Mô tả</th>
                                <th className="px-6 py-3 text-center">Quyền hạn</th>
                                <th className="px-6 py-3 w-28 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu. Vui lòng thử lại!</td></tr>
                            ) : roles.length === 0 ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500 italic">Chưa có vai trò nào.</td></tr>
                            ) : (
                                <>
                                    {roles.map((role: any) => (
                                        <tr key={role.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{role.id}</td>
                                            <td className="px-6 py-3 font-bold text-[#8d6e63]">{role.name}</td>
                                            <td className="px-6 py-3 text-stone-500">{role.description}</td>
                                            <td className="px-6 py-3 text-center">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#8d6e63]/10 text-[#8d6e63] border border-[#8d6e63]/20">
                                                    <FiKey /> {role.permissions?.length || 0} quyền
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasAuthority('EMPLOYEE_UPDATE') && ( // Quyền sửa Role
                                                        <button onClick={() => { setEditingRole(role); setIsModalOpen(true); }} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors">
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                    )}
                                                    {hasAuthority('EMPLOYEE_DELETE') && ( // Quyền xóa Role
                                                        <button
                                                            onClick={() => openDeleteConfirm(role.id, role.name)}
                                                            className="text-rose-500 hover:bg-rose-50 p-1.5 rounded transition-colors"
                                                        >
                                                            <FiTrash2 size={16} />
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
                    itemName="vai trò"
                    onPageChange={setPage}
                />
            </div>
            <RoleFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editingRole={editingRole} />

            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={() => roleToDelete && deleteMutation.mutate(roleToDelete.id)}
                isLoading={deleteMutation.isPending}
                title="Xác nhận xóa vai trò"
                message={`Bạn có chắc chắn muốn xóa vai trò "${roleToDelete?.name}"? Các nhân sự đang giữ vai trò này có thể bị mất quyền truy cập hệ thống.`}
            />
        </div>
    );
}