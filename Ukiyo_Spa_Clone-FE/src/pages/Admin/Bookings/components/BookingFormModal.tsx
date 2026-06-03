import { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { FiPlus, FiTrash2, FiScissors, FiUser, FiCalendar, FiLock } from 'react-icons/fi';
import { createAdminBooking, updateAdminBooking, fetchAdminServices, fetchAdminStaffs } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import BaseModal from '../../../../components/Admin/BaseModal';

import type { Booking, BookingPayload, BookingDetail, PageResponse, Service, ServiceOption, Staff } from '../../../../types';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    booking?: Booking | null;
};

interface DetailFormState {
    id?: number;
    serviceId: string | number;
    optionId: string | number;
    staffId: string | number;
    startTime: string;
}

interface BookingFormState {
    customerEmail: string;
    guestName: string;
    guestPhone: string;
    bookingDate: string;
    notes: string;
    details: DetailFormState[];
}

interface BackendError {
    response?: {
        data?: Record<string, string> & { message?: string };
    };
}

const initialState: BookingFormState = {
    customerEmail: '',
    guestName: '',
    guestPhone: '',
    bookingDate: '',
    notes: '',
    details: [{ serviceId: '', optionId: '', staffId: '', startTime: '' }]
};

export default function BookingFormModal({ isOpen, onClose, booking }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();

    const { data: servicesData } = useQuery<PageResponse<Service>>({ queryKey: ['adminServicesAll'], queryFn: () => fetchAdminServices(0, 100) });
    const { data: staffsData } = useQuery<PageResponse<Staff>>({ queryKey: ['adminStaffsAll'], queryFn: () => fetchAdminStaffs(0, 100) });

    const [isMember, setIsMember] = useState<boolean>(true);
    const [formData, setFormData] = useState<BookingFormState>(initialState);
    const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);

    useEffect(() => {
        if (isOpen) {
            clearAllErrors();
            if (booking) {
                if (servicesData && staffsData && !isDataLoaded) {
                    const hasEmail = !!booking.customerEmail;
                    setIsMember(hasEmail);

                    setFormData({
                        customerEmail: booking.customerEmail || '',
                        guestName: booking.guestName || booking.customerName || '',
                        guestPhone: booking.guestPhone || booking.customerPhone || '',
                        bookingDate: booking.bookingDate || '',
                        notes: booking.notes || '',
                        details: booking.details.map((d: BookingDetail) => {
                            const serviceMatch = servicesData.content.find((s: Service) => s.name.trim() === d.serviceName?.trim());

                            const optionMatch = serviceMatch?.options?.find((o: ServiceOption) => {
                                if (o.price === d.price) return true;
                                if (o.optionName && d.optionName && o.optionName.trim() === d.optionName.trim()) return true;
                                return false;
                            });

                            const staffMatch = staffsData.content.find((st: Staff) => st.fullName?.trim() === d.staffName?.trim());

                            return {
                                id: d.id,
                                serviceId: serviceMatch?.id || '',
                                optionId: optionMatch?.id || '',
                                staffId: staffMatch?.id || '',
                                startTime: d.startTime.substring(0, 5)
                            };
                        })
                    });
                    setIsDataLoaded(true);
                }
            } else {
                setIsMember(true);
                setFormData(initialState);
                setIsDataLoaded(true);
            }
        } else {
            setIsDataLoaded(false);
        }
    }, [isOpen, booking, servicesData, staffsData, isDataLoaded, clearAllErrors]);

    const addDetail = () => {
        setFormData((prev: BookingFormState) => ({
            ...prev,
            details: [...prev.details, { serviceId: '', optionId: '', staffId: '', startTime: '' }]
        }));
    };

    const removeDetail = (index: number) => {
        if (formData.details.length > 1) {
            setFormData((prev: BookingFormState) => {
                const newDetails = [...prev.details];
                newDetails.splice(index, 1);
                return { ...prev, details: newDetails };
            });
        }
    };

    const handleDetailChange = (index: number, field: keyof DetailFormState, value: string) => {
        setFormData((prev: BookingFormState) => {
            const newDetails = [...prev.details];
            newDetails[index] = { ...newDetails[index], [field]: value };
            if (field === 'serviceId') newDetails[index].optionId = '';
            return { ...prev, details: newDetails };
        });
        clearError(`details[${index}].${field}`);
    };

    const mutation = useMutation({
        mutationFn: (data: BookingPayload) =>
            booking ? updateAdminBooking(booking.id, data) : createAdminBooking(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminBookings'] });
            toast.success(booking ? 'Cập nhật lịch hẹn thành công!' : 'Tạo lịch hẹn thành công!');
            onClose();
        },
        onError: (err: BackendError) => {
            const isValidationErr = handleBackendErrors(err.response?.data);
            if (isValidationErr) {
                toast.error("Vui lòng kiểm tra lại các trường báo đỏ!");
            } else {
                toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi lưu lịch hẹn');
            }
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload: BookingPayload = {
            customerEmail: isMember ? formData.customerEmail : null,
            guestName: formData.guestName,
            guestPhone: formData.guestPhone,
            bookingDate: formData.bookingDate,
            notes: formData.notes,
            details: formData.details.map((d: DetailFormState) => ({
                id: booking && d.id ? d.id : undefined,
                serviceId: Number(d.serviceId),
                optionId: Number(d.optionId),
                staffId: d.staffId ? Number(d.staffId) : null,
                startTime: d.startTime.length === 5 ? `${d.startTime}:00` : d.startTime
            }))
        };
        mutation.mutate(payload);
    };

    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Hủy bỏ</button>
            <button type="submit" form="booking-form" disabled={mutation.isPending} className="px-8 py-2 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm">
                {mutation.isPending ? 'Đang xử lý...' : (booking ? 'Cập nhật' : 'Xác nhận tạo')}
            </button>
        </>
    );

    return (
        // Đưa về max-w-4xl để form gọn gàng, không quá bè ra hai bên
        <BaseModal title={booking ? "Chỉnh sửa lịch hẹn" : "Tạo lịch hẹn mới"} isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-4xl" footer={modalFooter}>

            {/* Form ôm khít tự nhiên, không ép chiều cao */}
            <form id="booking-form" onSubmit={handleSubmit} className="flex flex-col md:flex-row items-start gap-6 text-left">

                {/* === CỘT TRÁI: THÔNG TIN (40%) === */}
                <div className="w-full md:w-5/12 flex flex-col gap-4 border-r border-stone-100 pr-6">

                    <div className="flex bg-stone-100 p-1 rounded relative">
                        {!!booking && <div className="absolute inset-0 z-10 cursor-not-allowed" title="Không thể thay đổi loại khách hàng khi cập nhật"></div>}
                        <button
                            type="button"
                            onClick={() => { if (!booking) { setIsMember(true); clearAllErrors(); } }}
                            disabled={!!booking}
                            className={`flex-1 text-[11px] uppercase tracking-wider py-1.5 rounded font-bold transition-all flex items-center justify-center gap-1 ${isMember ? 'bg-white shadow-sm text-[#8d6e63]' : 'text-stone-400'} ${!!booking ? 'opacity-60' : 'hover:text-[#8d6e63]'}`}
                        >
                            Thành viên {!!booking && isMember && <FiLock size={10} />}
                        </button>
                        <button
                            type="button"
                            onClick={() => { if (!booking) { setIsMember(false); clearAllErrors(); } }}
                            disabled={!!booking}
                            className={`flex-1 text-[11px] uppercase tracking-wider py-1.5 rounded font-bold transition-all flex items-center justify-center gap-1 ${!isMember ? 'bg-white shadow-sm text-[#8d6e63]' : 'text-stone-400'} ${!!booking ? 'opacity-60' : 'hover:text-[#8d6e63]'}`}
                        >
                            Khách lẻ {!!booking && !isMember && <FiLock size={10} />}
                        </button>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-[11px] font-bold text-[#8d6e63] flex items-center gap-1.5 uppercase border-b border-stone-100 pb-1.5"><FiUser size={14} /> Liên hệ</h4>
                        {isMember ? (
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-stone-400 uppercase">Email tài khoản</label>
                                <input id="customerEmail" name="customerEmail" type="email" value={formData.customerEmail} onChange={e => { setFormData((prev) => ({ ...prev, customerEmail: e.target.value })); clearError('customerEmail'); }} placeholder="Nhập email..." className={`w-full px-3 py-2 text-sm border rounded outline-none transition-colors ${errors.customerEmail ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-stone-200 focus:border-[#8d6e63]'}`} />
                                {errors.customerEmail && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.customerEmail}</p>}
                            </div>
                        ) : (
                            <>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-stone-400 uppercase">Họ tên</label>
                                    <input id="guestName" name="guestName" type="text" value={formData.guestName} onChange={e => { setFormData(prev => ({ ...prev, guestName: e.target.value })); clearError('guestName'); }} placeholder="Nguyễn Văn A" className={`w-full px-3 py-2 text-sm border rounded outline-none transition-colors ${errors.guestName ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-stone-200 focus:border-[#8d6e63]'}`} />
                                    {errors.guestName && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.guestName}</p>}
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-stone-400 uppercase">Điện thoại</label>
                                    <input id="guestPhone" name="guestPhone" type="tel" value={formData.guestPhone} onChange={e => { setFormData(prev => ({ ...prev, guestPhone: e.target.value })); clearError('guestPhone'); }} placeholder="0912345678" className={`w-full px-3 py-2 text-sm border rounded outline-none transition-colors ${errors.guestPhone ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-stone-200 focus:border-[#8d6e63]'}`} />
                                    {errors.guestPhone && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.guestPhone}</p>}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-[11px] font-bold text-[#8d6e63] flex items-center gap-1.5 uppercase border-b border-stone-100 pb-1.5"><FiCalendar size={14} /> Lịch hẹn</h4>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-stone-400 uppercase">Ngày đến</label>
                            <input id="bookingDate" name="bookingDate" type="date" value={formData.bookingDate} onChange={e => { setFormData(prev => ({ ...prev, bookingDate: e.target.value })); clearError('bookingDate'); }} className={`w-full px-3 py-2 text-sm border rounded outline-none transition-colors ${errors.bookingDate ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-stone-200 focus:border-[#8d6e63]'}`} />
                            {errors.bookingDate && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.bookingDate}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-stone-400 uppercase">Ghi chú</label>
                            <textarea id="notes" name="notes" rows={2} value={formData.notes} onChange={e => { setFormData(prev => ({ ...prev, notes: e.target.value })); clearError('notes'); }} className={`w-full px-3 py-2 text-sm border rounded outline-none resize-none transition-colors ${errors.notes ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-stone-200 focus:border-[#8d6e63]'}`} placeholder="Yêu cầu riêng..." />
                            {errors.notes && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.notes}</p>}
                        </div>
                    </div>
                </div>

                {/* === CỘT PHẢI: DỊCH VỤ (60%) === */}
                <div className="w-full md:w-7/12 flex flex-col pl-2">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-[11px] font-bold text-[#8d6e63] flex items-center gap-1.5 uppercase"><FiScissors size={14} /> Danh sách dịch vụ</h4>
                        <button type="button" onClick={addDetail} className="text-[10px] bg-stone-100 text-stone-600 px-2.5 py-1.5 rounded hover:bg-stone-200 font-bold transition-all flex items-center gap-1 uppercase">
                            <FiPlus /> Thêm
                        </button>
                    </div>

                    {errors.details && <p className="text-red-500 text-[11px] font-medium mb-3 p-2 bg-red-50 rounded border border-red-100">{errors.details}</p>}

                    {/* RÀNG BUỘC ĐỘ CAO max-h-[320px]: Không bao giờ dài hơn cột trái, tuyệt đối không đẩy rách Modal */}
                    <div className="overflow-y-auto space-y-4 pr-3 pb-2 max-h-[320px] 
                                    [&::-webkit-scrollbar]:w-1.5 
                                    [&::-webkit-scrollbar-track]:bg-transparent 
                                    [&::-webkit-scrollbar-thumb]:bg-stone-200 
                                    [&::-webkit-scrollbar-thumb]:rounded-full
                                    hover:[&::-webkit-scrollbar-thumb]:bg-stone-300 transition-colors">
                        {formData.details.map((detail: DetailFormState, index: number) => {
                            const serviceErr = errors[`details[${index}].serviceId`];
                            const optionErr = errors[`details[${index}].optionId`];
                            const staffErr = errors[`details[${index}].staffId`];
                            const startTimeErr = errors[`details[${index}].startTime`];

                            return (
                                <div key={index} className={`relative p-4 border rounded-lg ${serviceErr || optionErr || startTimeErr ? 'border-red-300 bg-red-50/30' : 'border-stone-200 bg-stone-50/50'}`}>
                                    {formData.details.length > 1 && (
                                        <button type="button" onClick={() => removeDetail(index)} className="absolute top-2.5 right-2.5 text-red-400 hover:text-red-600 transition-colors p-1 bg-white rounded-full shadow-sm border border-stone-100 z-10">
                                            <FiTrash2 size={14} />
                                        </button>
                                    )}

                                    {/* 2 TRÊN (Dịch vụ - Gói) */}
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase">Dịch vụ</label>
                                            <select id={`details[${index}].serviceId`} name={`details[${index}].serviceId`} value={detail.serviceId} onChange={e => handleDetailChange(index, 'serviceId', e.target.value)} className={`w-full text-sm border p-2 rounded outline-none transition-colors ${serviceErr ? 'border-red-500 focus:border-red-500 bg-white' : 'border-stone-200 focus:border-[#8d6e63] bg-white'}`}>
                                                <option value="">-- Chọn --</option>
                                                {servicesData?.content?.map((s: Service) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                            </select>
                                            {serviceErr && <p className="text-red-500 text-[10px] mt-1 font-medium">{serviceErr}</p>}
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase">Gói & Giá</label>
                                            <select id={`details[${index}].optionId`} name={`details[${index}].optionId`} value={detail.optionId} onChange={e => handleDetailChange(index, 'optionId', e.target.value)} disabled={!detail.serviceId} className={`w-full text-sm border p-2 rounded outline-none transition-colors ${optionErr ? 'border-red-500 focus:border-red-500 bg-white' : 'border-stone-200 focus:border-[#8d6e63] bg-white disabled:bg-stone-100 disabled:text-stone-400'}`}>
                                                <option value="">-- Chọn --</option>
                                                {servicesData?.content?.find((s: Service) => s.id == detail.serviceId)?.options?.map((o: ServiceOption) => {
                                                    const optName = o.optionName || `${o.durationMinutes} phút`;
                                                    const optPrice = o.price ? ` - ${new Intl.NumberFormat('vi-VN').format(o.price)}đ` : '';
                                                    return <option key={o.id} value={o.id}>{optName}{optPrice}</option>
                                                })}
                                            </select>
                                            {optionErr && <p className="text-red-500 text-[10px] mt-1 font-medium">{optionErr}</p>}
                                        </div>
                                    </div>

                                    {/* 2 DƯỚI (Nhân viên - Giờ bắt đầu) */}
                                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-200">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase">Nhân viên (Tùy chọn)</label>
                                            <select id={`details[${index}].staffId`} name={`details[${index}].staffId`} value={detail.staffId} onChange={e => handleDetailChange(index, 'staffId', e.target.value)} className={`w-full text-sm border p-2 rounded outline-none transition-colors ${staffErr ? 'border-red-500 focus:border-red-500 bg-white' : 'border-stone-200 focus:border-[#8d6e63] bg-white'}`}>
                                                <option value="">-- Bất kỳ --</option>
                                                {staffsData?.content?.map((st: Staff) => <option key={st.id} value={st.id}>{st.fullName}</option>)}
                                            </select>
                                            {staffErr && <p className="text-red-500 text-[10px] mt-1 font-medium">{staffErr}</p>}
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase">Giờ bắt đầu</label>
                                            <input id={`details[${index}].startTime`} name={`details[${index}].startTime`} type="time" value={detail.startTime} onChange={e => handleDetailChange(index, 'startTime', e.target.value)} className={`w-full text-sm border p-2 rounded outline-none transition-colors ${startTimeErr ? 'border-red-500 focus:border-red-500 bg-white' : 'border-stone-200 focus:border-[#8d6e63] bg-white'}`} />
                                            {startTimeErr && <p className="text-red-500 text-[10px] mt-1 font-medium">{startTimeErr}</p>}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </form>
        </BaseModal>
    );
}