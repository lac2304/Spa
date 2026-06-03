import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiStar, FiEdit3, FiAlertCircle } from 'react-icons/fi';
import type { Staff, PageResponse } from '../../../types';
import { fetchAdminStaffs } from '../../../services/adminApi';
import Pagination from '../../../components/Admin/Pagination';
import SpecialtyFormModal from './components/SpecialtyFormModal';
import noImageFallback from '../../../assets/images/no-image.svg';

export default function ManageSpecialties() {
    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

    // Lấy danh sách Kỹ thuật viên
    const { data, isLoading, isError } = useQuery<PageResponse<Staff>>({
        queryKey: ['adminStaffs', page, pageSize],
        queryFn: () => fetchAdminStaffs(page, pageSize),
        placeholderData: (prev: any) => prev,
    });

    const staffs = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = staffs.length > 0 ? pageSize - staffs.length : 0;

    const handleOpenEdit = (staff: Staff) => {
        setSelectedStaff(staff);
        setIsModalOpen(true);
    };

    return (
        <div className="flex flex-col gap-4 animate-fade-in">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden text-left">

                {/* HEADER */}
                <div className="p-5 border-b border-stone-200 flex justify-between items-center bg-stone-50/50">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiStar className="text-[#8d6e63]" /> Quản lý Chuyên môn KTV
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Phân công dịch vụ mà nhân viên có thể thực hiện</p>
                    </div>
                </div>

                {/* TABLE: ĐÃ BỔ SUNG CỘT CHUYÊN MÔN RIÊNG (TỔNG LÀ 6 CỘT) */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase text-[11px] font-bold border-b border-stone-200">
                            <tr>
                                <th className="px-5 py-4 w-16">ID</th>
                                <th className="px-5 py-4 w-[220px]">Kỹ thuật viên</th>
                                <th className="px-5 py-4 w-32">Liên hệ</th>
                                <th className="px-5 py-4 w-40">Chuyên môn</th>
                                <th className="px-5 py-4">Dịch vụ phụ trách</th>
                                <th className="px-5 py-4 w-20 text-center">Thao tác</th>
                            </tr>
                        </thead>

                        <tbody className="bg-white divide-y divide-stone-100">
                            {isLoading ? (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-stone-500"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8d6e63] mx-auto mb-3"></div>Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-red-500 font-medium"><FiAlertCircle className="mx-auto mb-2" size={24} />Có lỗi xảy ra.</td></tr>
                            ) : staffs.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-stone-400">Chưa có nhân viên nào.</td></tr>
                            ) : (
                                <>
                                    {staffs.map((staff) => (
                                        <tr key={staff.id} className="hover:bg-stone-50/50 transition-colors h-[84px]">
                                            <td className="px-5 py-3 font-medium text-stone-900 whitespace-nowrap">#{staff.id}</td>

                                            {/* Cột Kỹ thuật viên (Chỉ còn Ảnh + Tên) */}
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-3">
                                                    <img src={staff.image || noImageFallback} alt={staff.fullName} className="w-10 h-10 object-cover rounded-full border border-stone-200 bg-stone-50 shrink-0" />
                                                    <span className="font-bold text-stone-800 text-sm leading-tight">{staff.fullName}</span>
                                                </div>
                                            </td>

                                            {/* Cột Liên hệ */}
                                            <td className="px-5 py-3 whitespace-nowrap">
                                                <span className="text-sm font-medium text-stone-600">{staff.phone || '---'}</span>
                                            </td>

                                            {/* CỘT CHUYÊN MÔN MỚI */}
                                            <td className="px-5 py-3">
                                                {staff.specialty ? (
                                                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded border border-amber-200/60 inline-block line-clamp-1" title={staff.specialty}>
                                                        {staff.specialty}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-stone-400 italic">Chưa cập nhật</span>
                                                )}
                                            </td>

                                            {/* Cột Dịch vụ phụ trách */}
                                            <td className="px-5 py-3">
                                                {staff.serviceIds && staff.serviceIds.length > 0 ? (
                                                    <div className="flex flex-col gap-1.5 max-w-[400px]">
                                                        <span className="bg-[#8d6e63]/10 text-[#8d6e63] w-max px-2 py-0.5 rounded text-[10px] font-bold border border-[#8d6e63]/20">
                                                            Đảm nhận {staff.serviceIds.length} dịch vụ
                                                        </span>
                                                        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed" title={staff.serviceNames?.join(', ')}>
                                                            {staff.serviceNames?.join(', ')}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-stone-400 italic">Chưa được phân công dịch vụ nào</span>
                                                )}
                                            </td>

                                            <td className="px-5 py-3 text-center">
                                                <button onClick={() => handleOpenEdit(staff)} className="text-stone-400 hover:text-[#8d6e63] bg-white hover:bg-stone-100 border border-transparent hover:border-stone-200 p-2 rounded transition-all" title="Cập nhật chuyên môn">
                                                    <FiEdit3 size={18} className="mx-auto" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {emptyRows > 0 && Array.from({ length: emptyRows }).map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-[84px]"><td colSpan={6}></td></tr>
                                    ))}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                {!isLoading && !isError && (
                    <Pagination page={page} totalPages={totalPages} totalElements={totalElements} isLast={isLast} itemName="nhân viên" onPageChange={setPage} />
                )}
            </div>

            <SpecialtyFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} staff={selectedStaff} />
        </div>
    );
}