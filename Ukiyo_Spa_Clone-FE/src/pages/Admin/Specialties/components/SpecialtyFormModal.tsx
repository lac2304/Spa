import { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { FiInfo, FiCheck, FiSearch } from 'react-icons/fi';
import { assignServicesToStaffApi, fetchAdminServices } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import BaseModal from '../../../../components/Admin/BaseModal';
import type { Staff, Service, PageResponse } from '../../../../types';
import noImageFallback from '../../../../assets/images/no-image.svg';

type Props = { isOpen: boolean; onClose: () => void; staff: Staff | null; };

export default function SpecialtyFormModal({ isOpen, onClose, staff }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();

    // Mảng lưu ID các dịch vụ được chọn
    const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch toàn bộ dịch vụ để làm list lựa chọn
    const { data: servicesData } = useQuery<PageResponse<Service>>({
        queryKey: ['adminServicesAll'],
        queryFn: () => fetchAdminServices(0, 100), // Lấy tối đa để chọn
        enabled: isOpen,
    });

    const services = servicesData?.content || [];

    useEffect(() => {
        if (isOpen && staff) {
            const initialIds = staff.serviceIds || [];
            setSelectedServiceIds(initialIds);
            setSearchTerm('');
        }
    }, [isOpen, staff]);

    // Xử lý Click Chọn / Bỏ chọn Dịch vụ
    const toggleService = (serviceId: number) => {
        setSelectedServiceIds(prev =>
            prev.includes(serviceId)
                ? prev.filter(id => id !== serviceId) // Đã chọn -> Bỏ chọn
                : [...prev, serviceId]                // Chưa chọn -> Chọn
        );
    };

    // API Lưu
    const mutation = useMutation({
        mutationFn: (serviceIds: number[]) => assignServicesToStaffApi(staff!.id, serviceIds),
        onSuccess: () => {
            toast.success('Đã cập nhật chuyên môn thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminStaffs'] });
            onClose();
        },
        onError: () => toast.error('Cập nhật thất bại. Vui lòng thử lại!')
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        mutation.mutate(selectedServiceIds);
    };

    // Tìm kiếm dịch vụ bên trong modal
    const filteredServices = services.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Đóng</button>
            <button
                type="submit"
                form="specialty-form"
                disabled={mutation.isPending}
                className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm"
            >
                {mutation.isPending ? 'Đang lưu...' : `Lưu (${selectedServiceIds.length} dịch vụ)`}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={`Chuyên môn: ${staff?.fullName || ''}`}
            maxWidthClass="max-w-4xl"
            footer={modalFooter}
        >
            <form id="specialty-form" onSubmit={handleSubmit} className="flex flex-col md:flex-row items-start gap-8 text-left">

                {/* === CỘT TRÁI (40%): THÔNG TIN KTV === */}
                <div className="w-full md:w-[40%] flex flex-col gap-4 border-r border-stone-100 pr-6">
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest">Kỹ thuật viên</label>
                    <div className="w-full aspect-square rounded-lg overflow-hidden border border-stone-200 bg-stone-50 shadow-sm">
                        <img src={staff?.image || noImageFallback} alt="Staff" className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-bold text-stone-800 text-lg leading-tight">{staff?.fullName}</h3>
                        <p className="text-sm font-medium text-[#8d6e63]">{staff?.specialty}</p>
                    </div>

                    <div className="mt-2 p-3 bg-amber-50 text-amber-700 text-[11px] rounded border border-amber-200/60 font-medium flex gap-2 items-start leading-relaxed">
                        <FiInfo size={14} className="shrink-0 mt-0.5" />
                        <span>Chỉ định các dịch vụ mà nhân viên này có thể thực hiện. Nhân viên sẽ hiển thị trong luồng Đặt lịch khi khách chọn các dịch vụ này.</span>
                    </div>
                </div>

                {/* === CỘT PHẢI (60%): CHỌN DỊCH VỤ === */}
                <div className="w-full md:w-[60%] flex flex-col min-h-0 pl-2">

                    <div className="flex justify-between items-center border-b border-stone-200 pb-3 mb-4 shrink-0">
                        <label className="block text-xs font-bold text-stone-800 uppercase tracking-widest">
                            Danh sách Dịch vụ <span className="text-stone-400 font-normal normal-case">({selectedServiceIds.length} đã chọn)</span>
                        </label>

                        {/* Khung tìm kiếm mini */}
                        <div className="relative">
                            <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400" size={14} />
                            <input
                                type="text"
                                placeholder="Tìm dịch vụ..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="pl-8 pr-3 py-1.5 text-xs border border-stone-200 rounded-full outline-none focus:border-[#8d6e63] w-40"
                            />
                        </div>
                    </div>

                    {/* VÙNG CUỘN ĐỘC LẬP - KHÔNG VỠ KHUNG MODAL */}
                    <div className="overflow-y-auto max-h-[380px] pr-2 space-y-3 custom-scrollbar [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-stone-300 [&::-webkit-scrollbar-thumb]:rounded-full">
                        {filteredServices.length === 0 ? (
                            <div className="text-center py-8 text-stone-400 text-sm">Không tìm thấy dịch vụ nào.</div>
                        ) : (
                            filteredServices.map(service => {
                                const isSelected = selectedServiceIds.includes(service.id);
                                return (
                                    <div
                                        key={service.id}
                                        onClick={() => toggleService(service.id)}
                                        className={`flex gap-3 items-center p-3 rounded-lg border shadow-sm cursor-pointer transition-all duration-200 ${isSelected ? 'bg-blue-50/30 border-blue-400' : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-md'}`}
                                    >
                                        <div className="w-12 h-12 shrink-0 rounded bg-stone-50 border border-stone-200 overflow-hidden">
                                            <img src={service.imageUrl || noImageFallback} alt={service.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-bold text-stone-800 line-clamp-1">{service.name}</h4>
                                            <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">{service.description}</p>
                                        </div>

                                        {/* Icon Checkmark */}
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-blue-500 text-white' : 'border border-stone-300 text-stone-100'}`}>
                                            <FiCheck size={14} />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

            </form>
        </BaseModal>
    );
}