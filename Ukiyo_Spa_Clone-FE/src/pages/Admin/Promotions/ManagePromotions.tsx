import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiGift, FiLock, FiUnlock, FiCalendar } from 'react-icons/fi';
import type { Promotion, PageResponse } from '../../../types';
import { fetchAdminPromotions, toggleAdminPromotionStatus } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import PromotionFormModal from './components/PromotionFormModal';
import Pagination from '../../../components/Admin/Pagination';

export default function ManagePromotions() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);

    const { data, isLoading, isError } = useQuery<PageResponse<Promotion>>({
        queryKey: ['adminPromotions', page, pageSize],
        queryFn: () => fetchAdminPromotions(page, pageSize),
        placeholderData: (prev: any) => prev,
    });

    const promotions = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = Math.max(0, pageSize - promotions.length);

    const toggleMutation = useMutation({
        mutationFn: toggleAdminPromotionStatus,
        onSuccess: () => {
            toast.success('Đã cập nhật trạng thái khuyến mãi!');
            queryClient.invalidateQueries({ queryKey: ['adminPromotions'] });
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi thao tác')
    });

    const formatDate = (isoString: string) => {
        if (!isoString) return '';
        return new Date(isoString).toLocaleDateString('vi-VN');
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden text-left">

                {/* HEADER CARD */}
                <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiGift className="text-[#8d6e63]" /> Chương trình Khuyến mãi
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Quản lý mã giảm giá và các ưu đãi sự kiện</p>
                    </div>
                    {hasAuthority('PROMOTION_CREATE') && (
                        <button
                            onClick={() => { setEditingPromotion(null); setIsModalOpen(true); }}
                            className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm"
                        >
                            <FiPlus /> Tạo khuyến mãi
                        </button>
                    )}
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3 w-1/4">Mã / Thông tin</th>
                                <th className="px-6 py-3 w-1/4 text-center">Mức giảm</th>
                                <th className="px-6 py-3">Thời gian hiệu lực</th>
                                <th className="px-6 py-3 w-28 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu.</td></tr>
                            ) : promotions.length === 0 ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500 italic">Chưa có mã khuyến mãi nào.</td></tr>
                            ) : (
                                <>
                                    {promotions.map((promo) => (
                                        <tr key={promo.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{promo.id}</td>
                                            <td className="px-6 py-3">
                                                <div className="font-bold text-[#8d6e63] text-base tracking-wider">{promo.code}</div>
                                                <div className="text-[10px] text-stone-400 line-clamp-1">{promo.description}</div>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                {promo.discountPercent && promo.discountPercent > 0 ? (
                                                    <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 px-2.5 py-1 rounded text-[11px] font-bold">
                                                        -{promo.discountPercent}%
                                                    </span>
                                                ) : (
                                                    <span className="bg-blue-50 text-blue-600 border border-blue-200 px-2.5 py-1 rounded text-[11px] font-bold">
                                                        -{promo.discountAmount?.toLocaleString('vi-VN')}đ
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex flex-col gap-1 text-[11px] text-stone-500 font-medium">
                                                    <span className="flex items-center gap-1.5"><FiCalendar className="text-stone-300" /> {formatDate(promo.startDate)}</span>
                                                    <span className="flex items-center gap-1.5"><FiCalendar className="text-stone-300" /> {formatDate(promo.endDate)}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasAuthority('PROMOTION_UPDATE') && (
                                                        <button
                                                            onClick={() => { setEditingPromotion(promo); setIsModalOpen(true); }}
                                                            className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors"
                                                            title="Sửa"
                                                        >
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                    )}
                                                    {hasAuthority('PROMOTION_DELETE') && (
                                                        <button
                                                            onClick={() => toggleMutation.mutate(promo.id)}
                                                            className={`p-1.5 rounded transition-colors ${promo.isActive ? 'text-rose-500 hover:bg-rose-50' : 'text-stone-400 hover:bg-stone-100'}`}
                                                            title={promo.isActive ? "Tạm ngưng" : "Kích hoạt"}
                                                        >
                                                            {promo.isActive ? <FiLock size={16} /> : <FiUnlock size={16} />}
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

                <Pagination
                    page={page}
                    totalPages={totalPages}
                    totalElements={totalElements}
                    isLast={isLast}
                    itemName="khuyến mãi"
                    onPageChange={setPage}
                />
            </div>

            <PromotionFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                editingPromotion={editingPromotion}
            />
        </div>
    );
}