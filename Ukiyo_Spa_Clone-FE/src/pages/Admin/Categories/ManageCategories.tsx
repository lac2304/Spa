import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiBox, FiLock, FiUnlock, FiImage } from 'react-icons/fi';
import type { PageResponse } from '../../../types';
import { fetchAdminCategories, toggleAdminCategoryStatus } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import CategoryFormModal from './components/CategoryFormModal';
import Pagination from '../../../components/Admin/Pagination';
import noImageFallback from '../../../assets/images/no-image.svg';

export default function ManageCategories() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<any | null>(null);

    const { data, isLoading, isError } = useQuery<PageResponse<any>>({
        queryKey: ['adminCategories', page, pageSize],
        queryFn: () => fetchAdminCategories(page, pageSize),
        placeholderData: (prev) => prev,
    });

    const categories = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = Math.max(0, pageSize - categories.length);

    const toggleMutation = useMutation({
        mutationFn: toggleAdminCategoryStatus,
        onSuccess: () => {
            toast.success('Đã cập nhật trạng thái danh mục!');
            queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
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
                            <FiBox className="text-[#8d6e63]" /> Quản lý Danh mục
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Phân loại các dịch vụ Spa để hiển thị trên Website</p>
                    </div>
                    {hasAuthority('SERVICE_CREATE') && (
                        <button onClick={() => { setEditingCategory(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm">
                            <FiPlus /> Thêm danh mục mới
                        </button>
                    )}
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3 w-1/3">Hình ảnh & Tên danh mục</th>
                                <th className="px-6 py-3 w-1/3">Mô tả</th>
                                <th className="px-6 py-3 w-32 text-center">Trạng thái</th>
                                <th className="px-6 py-3 w-28 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu. Vui lòng thử lại!</td></tr>
                            ) : categories.length === 0 ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500 italic">Chưa có danh mục nào.</td></tr>
                            ) : (
                                <>
                                    {categories.map((cat: any) => (
                                        <tr key={cat.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{cat.id}</td>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-10 rounded border border-stone-200 overflow-hidden shrink-0 bg-stone-100 flex items-center justify-center">
                                                        {cat.heroImageUrl ? (
                                                            <img src={cat.heroImageUrl} alt={cat.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = noImageFallback; }} />
                                                        ) : (
                                                            <FiImage className="text-stone-300" size={20} />
                                                        )}
                                                    </div>
                                                    <div className="font-bold text-stone-900 text-sm">{cat.name}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="text-xs text-stone-500 line-clamp-2" title={cat.description}>{cat.description}</div>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${cat.isActive
                                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                    : 'bg-stone-100 text-stone-500 border-stone-300'
                                                    }`}>
                                                    {cat.isActive ? 'Hiển thị' : 'Đang ẩn'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasAuthority('SERVICE_UPDATE') && (
                                                        <button onClick={() => { setEditingCategory(cat); setIsModalOpen(true); }} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors" title="Sửa danh mục">
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                    )}
                                                    {hasAuthority('SERVICE_DELETE') && (
                                                        <button onClick={() => toggleMutation.mutate(cat.id)} className={`p-1.5 rounded transition-colors ${cat.isActive ? 'text-rose-500 hover:bg-rose-50' : 'text-stone-400 hover:bg-stone-100'}`} title={cat.isActive ? "Ẩn danh mục" : "Hiển thị"}>
                                                            {cat.isActive ? <FiLock size={16} /> : <FiUnlock size={16} />}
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

                {/* TÍCH HỢP PHÂN TRANG DÙNG CHUNG */}
                <Pagination page={page} totalPages={totalPages} totalElements={totalElements} isLast={isLast} itemName="danh mục" onPageChange={setPage} />
            </div>

            <CategoryFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editingCategory={editingCategory} />
        </div>
    );
}