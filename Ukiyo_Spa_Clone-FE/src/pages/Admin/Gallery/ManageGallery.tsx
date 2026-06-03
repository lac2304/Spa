import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiImage, FiEdit3, FiAlertCircle } from 'react-icons/fi';
import type { Service, PageResponse } from '../../../types';
import { fetchAdminServices } from '../../../services/adminApi';
import Pagination from '../../../components/Admin/Pagination';
import GalleryFormModal from './components/GalleryFormModal';
import noImageFallback from '../../../assets/images/no-image.svg';

export default function ManageGalleries() {
    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<Service | null>(null);

    // Fetch danh sách dịch vụ (để lấy số lượng gallery)
    const { data, isLoading, isError } = useQuery<PageResponse<Service>>({
        queryKey: ['adminServices', page, pageSize],
        queryFn: () => fetchAdminServices(page, pageSize),
        placeholderData: (prev: any) => prev,
    });

    const services = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const totalElements = data?.totalElements || 0;
    const isLast = data?.last || false;

    const emptyRows = services.length > 0 ? pageSize - services.length : 0;

    const handleOpenEdit = (service: Service) => {
        setSelectedService(service);
        setIsModalOpen(true);
    };

    return (
        <div className="flex flex-col gap-4 animate-fade-in">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden text-left">

                {/* HEADER - KHÔNG CÓ NÚT THÊM MỚI, CHỈ HIỂN THỊ TIÊU ĐỀ */}
                <div className="p-5 border-b border-stone-200 flex justify-between items-center bg-stone-50/50">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 flex items-center gap-2">
                            <FiImage className="text-[#8d6e63]" /> Quản lý Gallery Dịch vụ
                        </h2>
                        <p className="text-sm text-stone-500 mt-1">Cập nhật bộ sưu tập hình ảnh cho từng dịch vụ Spa</p>
                    </div>
                </div>

                {/* TABLE: ĐÚNG 5 CỘT THEO YÊU CẦU */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-stone-600">
                        <thead className="bg-stone-50 text-stone-700 uppercase text-[11px] font-bold border-b border-stone-200">
                            <tr>
                                <th className="px-5 py-4 w-20">ID</th>
                                <th className="px-5 py-4 w-32">Hình ảnh</th>
                                <th className="px-5 py-4">Tên Dịch vụ</th>
                                <th className="px-5 py-4 w-32 text-center">Gallery</th>
                                <th className="px-5 py-4 w-24 text-center">Thao tác</th>
                            </tr>
                        </thead>

                        <tbody className="bg-white divide-y divide-stone-100">
                            {isLoading ? (
                                <tr><td colSpan={5} className="px-5 py-12 text-center text-stone-500"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8d6e63] mx-auto mb-3"></div>Đang tải dữ liệu...</td></tr>
                            ) : isError ? (
                                <tr><td colSpan={5} className="px-5 py-12 text-center text-red-500 font-medium"><FiAlertCircle className="mx-auto mb-2" size={24} />Có lỗi xảy ra khi tải dữ liệu.</td></tr>
                            ) : services.length === 0 ? (
                                <tr><td colSpan={5} className="px-5 py-12 text-center text-stone-400">Chưa có dịch vụ nào.</td></tr>
                            ) : (
                                <>
                                    {services.map((service) => (
                                        <tr key={service.id} className="hover:bg-stone-50/50 transition-colors h-[80px]">
                                            <td className="px-5 py-3 font-medium text-stone-900 whitespace-nowrap">#{service.id}</td>
                                            <td className="px-5 py-3">
                                                <img src={service.imageUrl || noImageFallback} alt={service.name} className="w-16 h-12 object-cover rounded border border-stone-200 bg-stone-50 shadow-sm" />
                                            </td>
                                            <td className="px-5 py-3 font-bold text-stone-800">{service.name}</td>
                                            <td className="px-5 py-3 text-center">
                                                {/* Hiển thị số lượng ảnh Gallery */}
                                                <span className="bg-stone-100 text-stone-600 px-3 py-1.5 rounded-md text-xs font-bold border border-stone-200">
                                                    {service.gallery?.length || 0} ảnh
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-center">
                                                {/* Nút Edit mở Modal Gallery */}
                                                <button onClick={() => handleOpenEdit(service)} className="text-stone-400 hover:text-[#8d6e63] bg-white hover:bg-stone-100 border border-transparent hover:border-stone-200 p-2 rounded transition-all" title="Cập nhật Gallery">
                                                    <FiEdit3 size={18} className="mx-auto" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {emptyRows > 0 && Array.from({ length: emptyRows }).map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-[80px]"><td colSpan={5}></td></tr>
                                    ))}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                {!isLoading && !isError && (
                    <Pagination page={page} totalPages={totalPages} totalElements={totalElements} isLast={isLast} itemName="dịch vụ" onPageChange={setPage} />
                )}
            </div>

            <GalleryFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} service={selectedService} />
        </div>
    );
}