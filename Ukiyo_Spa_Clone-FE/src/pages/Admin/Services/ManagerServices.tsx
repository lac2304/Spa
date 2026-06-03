import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiBox, FiLock, FiUnlock } from 'react-icons/fi';
import type { PageResponse } from '../../../types';
import { fetchAdminServices, toggleAdminServiceStatus } from '../../../services/adminApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import ServiceFormModal from './components/ServiceFormModal';
import Pagination from '../../../components/Admin/Pagination';
import noImageFallback from '../../../assets/images/no-image.svg';

export default function ManageServices() {
    const queryClient = useQueryClient();
    const { adminUser } = useAuth();
    const toast = useToast();

    const hasAuthority = (auth: string) => adminUser?.authorities?.includes(auth);

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingService, setEditingService] = useState<any>(null);

    const { data, isLoading, isError } = useQuery<PageResponse<any>>({
        queryKey: ['adminServices', page, pageSize],
        queryFn: () => fetchAdminServices(page, pageSize),
        placeholderData: (prev: any) => prev,
    });

    const services = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = Math.max(0, pageSize - services.length);

    const toggleMutation = useMutation({
        mutationFn: toggleAdminServiceStatus,
        onSuccess: () => {
            toast.success('Đã cập nhật trạng thái dịch vụ!');
            queryClient.invalidateQueries({ queryKey: ['adminServices'] });
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi thao tác')
    });

    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">

                {/* HEADER CARD - Đã đổi p-5 thành p-6 cho giống bảng Category */}
                <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiBox className="text-[#8d6e63]" /> Danh mục Dịch vụ Spa
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Quản lý nội dung, hình ảnh và bảng giá dịch vụ</p>
                    </div>
                    {hasAuthority('SERVICE_CREATE') && (
                        <button onClick={() => { setEditingService(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-[#8d6e63] hover:bg-[#795d54] text-white px-4 py-2 rounded transition-colors text-sm font-medium shadow-sm">
                            <FiPlus /> Thêm dịch vụ
                        </button>
                    )}
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase font-medium border-b border-stone-200">
                            <tr>
                                {/* ĐÃ CÂN ĐỐI LẠI CHIỀU RỘNG CÁC CỘT CHUẨN XÁC */}
                                <th className="px-6 py-3 w-16">ID</th>
                                <th className="px-6 py-3 w-1/3">Thông tin dịch vụ</th>
                                <th className="px-6 py-3 w-1/4">Danh mục</th>
                                <th className="px-6 py-3 w-36 text-center">Trạng thái</th>
                                <th className="px-6 py-3 w-28 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                            {isLoading ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500">Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-red-500">Lỗi tải dữ liệu. Vui lòng thử lại!</td></tr>
                            ) : services.length === 0 ? (
                                <tr><td colSpan={5} className="h-[380px] text-center text-stone-500 italic">Chưa có dịch vụ nào.</td></tr>
                            ) : (
                                <>
                                    {services.map((service: any) => (
                                        <tr key={service.id} className="hover:bg-stone-50 transition-colors h-[76px]">
                                            <td className="px-6 py-3 font-medium text-stone-900">#{service.id}</td>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded border border-stone-200 overflow-hidden shrink-0 bg-stone-100 flex items-center justify-center shadow-sm">
                                                        <img
                                                            src={service.imageUrl || noImageFallback}
                                                            alt={service.name}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => { e.currentTarget.src = noImageFallback; }}
                                                        />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-stone-900 text-sm line-clamp-1">{service.name}</span>
                                                        <span className="text-[10px] text-stone-400 italic">Gồm {service.options?.length || 0} gói giá</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <span className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded text-[11px] font-medium border border-stone-200">
                                                    {service.category?.name || 'Chưa phân loại'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                {/* Thêm whitespace-nowrap để chữ không bị rớt dòng */}
                                                <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap ${service.isActive
                                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                    : 'bg-stone-100 text-stone-500 border-stone-300'
                                                    }`}>
                                                    {service.isActive ? 'Hoạt động' : 'Tạm ẩn'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasAuthority('SERVICE_UPDATE') && (
                                                        <button onClick={() => { setEditingService(service); setIsModalOpen(true); }} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors" title="Chỉnh sửa">
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                    )}
                                                    {hasAuthority('SERVICE_DELETE') && (
                                                        <button onClick={() => toggleMutation.mutate(service.id)} className={`p-1.5 rounded transition-colors ${service.isActive ? 'text-rose-500 hover:bg-rose-50' : 'text-stone-400 hover:bg-stone-100'}`} title={service.isActive ? "Ẩn dịch vụ" : "Hiển thị"}>
                                                            {service.isActive ? <FiLock size={16} /> : <FiUnlock size={16} />}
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

                <Pagination page={page} totalPages={totalPages} totalElements={totalElements} isLast={isLast} itemName="dịch vụ" onPageChange={setPage} />
            </div>

            <ServiceFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editingService={editingService} />
        </div>
    );
}