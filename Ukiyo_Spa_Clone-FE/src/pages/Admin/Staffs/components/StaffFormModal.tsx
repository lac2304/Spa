import { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiAlertCircle, FiImage, FiUpload, FiPlus, FiTrash2, FiClock } from 'react-icons/fi';
import type { Staff } from '../../../../types';
import { createAdminStaff, updateAdminStaff } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';

import BaseModal from '../../../../components/Admin/BaseModal';

import noImageFallback from '../../../../assets/images/no-image.svg';

type Props = { isOpen: boolean; onClose: () => void; editingStaff: Staff | null };

const defaultFormState = { fullName: '', specialty: '', phone: '', image: '', isActive: true, schedules: [] };

const DAYS = [
    { key: 'MONDAY', label: 'T2' },
    { key: 'TUESDAY', label: 'T3' },
    { key: 'WEDNESDAY', label: 'T4' },
    { key: 'THURSDAY', label: 'T5' },
    { key: 'FRIDAY', label: 'T6' },
    { key: 'SATURDAY', label: 'T7' },
    { key: 'SUNDAY', label: 'CN' }
];

// Trục Y gồm 12 mốc từ 0 đến 11.
const Y_LABELS = [
    { label: '07:00', unit: 0 },
    { label: '08:00', unit: 1 },
    { label: '09:00', unit: 2 },
    { label: '10:00', unit: 3 },
    { label: '11:00', unit: 4 },
    // Nghỉ trưa nằm trọn trong khoảng unit 4 đến 5
    { label: '13:00', unit: 5 },
    { label: '14:00', unit: 6 },
    { label: '15:00', unit: 7 },
    { label: '16:00', unit: 8 },
    { label: '17:00', unit: 9 },
    { label: '18:00', unit: 10 },
    { label: '19:00', unit: 11 }
];

export default function StaffFormModal({ isOpen, onClose, editingStaff }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<any>(defaultFormState);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [activeShiftId, setActiveShiftId] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            if (editingStaff) {
                const mappedSchedules = (editingStaff.schedules || []).map((s: any) => ({
                    ...s,
                    id: Math.random().toString(36).substr(2, 9)
                }));
                setFormData({ ...editingStaff, schedules: mappedSchedules });
                setImagePreview(editingStaff.image || null);
            } else {
                setFormData(defaultFormState);
                setImagePreview(null);
            }
            setActiveShiftId(null);
            clearAllErrors();
        }
    }, [isOpen, editingStaff, clearAllErrors]);

    const handleChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
        clearError(field);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                toast.error("Vui lòng chọn ảnh nhỏ hơn 2MB!");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                setImagePreview(base64);
                handleChange('image', base64);
            };
            reader.readAsDataURL(file);
        }
    };

    // --- LOGIC BLOCK TIME ---
    const handleAddShift = (dayKey: string) => {
        const dayShifts = formData.schedules.filter((s: any) => s.dayOfWeek === dayKey);

        let newStart = '07:00';
        let newEnd = '11:00';

        const hasMorning = dayShifts.some((s: any) => s.startTime < '12:00');
        const hasAfternoon = dayShifts.some((s: any) => s.startTime >= '13:00' && s.startTime < '17:00');

        if (!hasMorning) {
            newStart = '07:00'; newEnd = '11:00';
        } else if (!hasAfternoon) {
            newStart = '13:00'; newEnd = '17:00';
        } else {
            newStart = '17:00'; newEnd = '19:00';
        }

        const newShift = {
            id: Math.random().toString(36).substr(2, 9),
            dayOfWeek: dayKey,
            startTime: newStart,
            endTime: newEnd
        };

        setFormData((prev: any) => ({ ...prev, schedules: [...prev.schedules, newShift] }));
        setActiveShiftId(newShift.id);
    };

    const handleUpdateActiveShift = (field: string, value: string) => {
        setFormData((prev: any) => ({
            ...prev,
            schedules: prev.schedules.map((s: any) => s.id === activeShiftId ? { ...s, [field]: value } : s)
        }));
    };

    const handleRemoveShift = (id: string) => {
        setFormData((prev: any) => ({
            ...prev,
            schedules: prev.schedules.filter((s: any) => s.id !== id)
        }));
        setActiveShiftId(null);
    };

    // Thuật toán gộp 2 tiếng nghỉ trưa thành 1 unit duy nhất trên bản đồ lưới
    const timeToUnit = (timeStr: string) => {
        if (!timeStr) return 0;
        let [h, m] = timeStr.split(':').map(Number);
        if (isNaN(h) || isNaN(m)) return 0;

        if (h < 7) { h = 7; m = 0; }
        if (h > 19) { h = 19; m = 0; }

        if (h < 11) {
            return (h - 7) + (m / 60);
        } else if (h >= 11 && h < 13) {
            // Ép khung 11h-13h vào chung 1 slot (từ unit 4 đến 5)
            return 4 + ((h - 11) + (m / 60)) / 2;
        } else {
            return 5 + (h - 13) + (m / 60);
        }
    };

    const mutation = useMutation({
        mutationFn: (data: any) => editingStaff
            ? updateAdminStaff({ id: editingStaff.id, data })
            : createAdminStaff(data),
        onSuccess: () => {
            toast.success(editingStaff ? 'Cập nhật thành công!' : 'Thêm nhân viên thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminStaffs'] });
            onClose();
        },
        onError: (err: any) => {
            const errorData = err?.response?.data;
            if (handleBackendErrors(errorData)) {
                toast.error('Vui lòng kiểm tra lại các trường báo đỏ!');
            } else if (errorData?.message) {
                toast.error(errorData.message);
            } else {
                toast.error('Lỗi hệ thống!');
            }
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const cleanSchedules = formData.schedules.map(({ id, ...rest }: any) => rest);
        mutation.mutate({ ...formData, schedules: cleanSchedules });
    };

    const activeShift = formData.schedules.find((s: any) => s.id === activeShiftId);

    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Hủy bỏ</button>
            <button type="submit" form="staff-form" disabled={mutation.isPending} className="px-8 py-2 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm">
                {mutation.isPending ? 'Đang lưu...' : 'Lưu thông tin'}
            </button>
        </>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={editingStaff ? 'Sửa thông tin nhân sự' : 'Thêm kỹ thuật viên mới'} maxWidthClass="max-w-5xl" footer={modalFooter}>
            <form id="staff-form" onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-5 text-left">

                {/* === CỘT TRÁI: THÔNG TIN CÁ NHÂN === */}
                <div className="w-full md:w-4/12 flex flex-col gap-4 border-r border-stone-100 pr-3">
                    <div className="flex flex-col items-center">
                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        <div onClick={() => fileInputRef.current?.click()} className={`w-24 h-24 rounded-full border-2 border-dashed bg-stone-50 flex flex-col items-center justify-center overflow-hidden relative group transition-colors cursor-pointer ${errors.image ? 'border-red-500' : 'border-stone-300 hover:border-[#8d6e63]'}`}>
                            {imagePreview ? (
                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = noImageFallback; }} />
                            ) : (
                                <div className="text-stone-400 flex flex-col items-center p-2 text-center">
                                    <FiImage size={20} className="mb-1 opacity-30" />
                                    <span className="text-[9px] uppercase font-bold tracking-widest">Ảnh</span>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                <FiUpload size={18} />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-1">
                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Họ và Tên *</label>
                            <input id="fullName" required type="text" value={formData.fullName} onChange={e => handleChange('fullName', e.target.value)} className={`w-full px-3 py-1.5 border rounded outline-none text-sm ${errors.fullName ? 'border-red-500 focus:ring-red-200' : 'border-stone-200 focus:ring-[#8d6e63]'}`} placeholder="Nguyễn Văn A" />
                            {errors.fullName && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.fullName}</p>}
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Số điện thoại *</label>
                            <input id="phone" required type="text" value={formData.phone} onChange={e => handleChange('phone', e.target.value)} className={`w-full px-3 py-1.5 border rounded outline-none text-sm ${errors.phone ? 'border-red-500' : 'border-stone-200'}`} placeholder="09xx xxx xxx" />
                            {errors.phone && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.phone}</p>}
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Chuyên môn / Vị trí *</label>
                            <input id="specialty" required type="text" value={formData.specialty} onChange={e => handleChange('specialty', e.target.value)} className={`w-full px-3 py-1.5 border rounded outline-none text-sm ${errors.specialty ? 'border-red-500' : 'border-stone-200'}`} placeholder="VD: Kỹ thuật viên" />
                            {errors.specialty && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.specialty}</p>}
                        </div>

                        <div className="mt-1">
                            <label className="flex items-center gap-2 cursor-pointer w-max">
                                <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} className="w-4 h-4 rounded text-[#8d6e63] focus:ring-[#8d6e63]" />
                                <span className="text-stone-700 font-bold text-xs">Nhân viên đang hoạt động</span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* === CỘT PHẢI: BẢNG LƯỚI BLOCK TIME === */}
                <div className="w-full md:w-8/12 flex flex-col">
                    <div className="mb-2">
                        <label className="block text-xs font-bold text-stone-800 uppercase tracking-widest">Khung thời gian (Block Time)</label>
                        <p className="text-[10px] text-stone-500 mt-0.5 italic">Nhấp dấu [+] để tạo ca. Nhấp vào block màu nâu để sửa/xóa giờ.</p>
                    </div>

                    {/* Header Ngày & Nút Thêm Ca */}
                    <div className="flex border border-b-0 border-stone-200 rounded-t-lg bg-stone-50 shadow-sm">
                        <div className="w-14 shrink-0 border-r border-stone-200 flex items-center justify-center text-stone-400">
                            <FiClock size={13} />
                        </div>
                        {DAYS.map(d => (
                            <div key={d.key} className="flex-1 border-r border-stone-200 last:border-r-0 p-1.5 flex items-center justify-center gap-1.5 group">
                                <span className="text-[10px] font-bold text-stone-700">{d.label}</span>
                                <button type="button" onClick={() => handleAddShift(d.key)} className="text-stone-400 bg-stone-200 hover:bg-[#8d6e63] hover:text-white p-[3px] rounded transition-all" title="Thêm ca">
                                    <FiPlus size={10} />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Ma trận Grid Lịch */}
                    <div className="relative h-[280px] flex border border-stone-200 bg-white shadow-sm overflow-hidden rounded-b-lg">

                        {/* Cột mốc giờ (Y Axis) */}
                        <div className="w-14 shrink-0 border-r border-stone-200 relative bg-stone-50/50">
                            {Y_LABELS.map(item => (
                                <div
                                    key={item.label}
                                    className="absolute w-full text-right pr-2 text-[10px] font-mono text-stone-500 font-medium"
                                    // Chặn đứng lỗi text bị cắt mất nửa: Nếu là mốc 07:00 thì ép cứng cách top 4px, 19:00 thì nhích lên 18px.
                                    style={{ top: item.unit === 0 ? '4px' : item.unit === 11 ? 'calc(100% - 18px)' : `calc(${(item.unit / 11) * 100}% - 7px)` }}
                                >
                                    {item.label}
                                </div>
                            ))}
                        </div>

                        {/* Không gian lưới và Vẽ Block */}
                        <div className="flex-1 flex relative">
                            {/* Line kẻ ngang */}
                            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(u => (
                                <div key={u} className="absolute w-full border-t border-stone-100 pointer-events-none" style={{ top: `${(u / 11) * 100}%` }}></div>
                            ))}

                            {/* Dải Nghỉ Trưa (Vắt ngang từ unit 4 đến unit 5) */}
                            <div className="absolute w-full bg-stone-100 flex items-center justify-center border-y border-stone-200 z-10 pointer-events-none" style={{ top: `${(4 / 11) * 100}%`, height: `${(1 / 11) * 100}%` }}>
                                <span className="text-[10px] font-bold text-stone-400 tracking-[0.4em] uppercase">Nghỉ trưa</span>
                            </div>

                            {/* Render Block của từng ngày */}
                            {DAYS.map(d => (
                                <div key={d.key} className="flex-1 border-r border-stone-200 last:border-r-0 relative z-20">
                                    {formData.schedules.filter((s: any) => s.dayOfWeek === d.key).map((s: any) => {
                                        const top = (timeToUnit(s.startTime) / 11) * 100;
                                        const bottom = (timeToUnit(s.endTime) / 11) * 100;
                                        const height = bottom - top;
                                        const isSelected = activeShiftId === s.id;

                                        return (
                                            <div
                                                key={s.id}
                                                onClick={() => setActiveShiftId(s.id)}
                                                className={`absolute w-[86%] left-[7%] rounded shadow-sm border flex flex-col items-center justify-center text-white overflow-hidden transition-all duration-200 cursor-pointer ${isSelected ? 'bg-[#795d54] border-[#5e4740] scale-105 shadow-md z-30' : 'bg-[#8d6e63] border-[#795d54] hover:bg-[#795d54]'}`}
                                                style={{ top: `${top}%`, height: `${height}%` }}
                                            >
                                                {height > 10 && (
                                                    <div className="flex flex-col items-center justify-center text-center">
                                                        <span className="text-[9px] font-bold leading-none font-mono">{s.startTime}</span>
                                                        {height > 15 && <span className="text-[7px] opacity-70 my-[1px]">đến</span>}
                                                        {height > 15 && <span className="text-[9px] font-bold leading-none font-mono">{s.endTime}</span>}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* VÙNG CHỈNH SỬA CHI TIẾT DƯỚI BẢNG */}
                    <div className="mt-2 h-[42px] bg-stone-50 border border-stone-200 rounded px-4 flex items-center justify-center transition-all">
                        {activeShiftId && activeShift ? (
                            <div className="flex items-center gap-3 animate-fade-in w-full justify-center">
                                <span className="text-[10px] font-bold text-stone-600 uppercase tracking-widest shrink-0">
                                    {DAYS.find(d => d.key === activeShift.dayOfWeek)?.label} :
                                </span>
                                <input
                                    type="time"
                                    value={activeShift.startTime}
                                    onChange={e => handleUpdateActiveShift('startTime', e.target.value)}
                                    className="border border-stone-300 rounded p-1 text-xs font-mono outline-none focus:border-[#8d6e63] bg-white w-20 text-center"
                                />
                                <span className="text-stone-400 font-medium">-</span>
                                <input
                                    type="time"
                                    value={activeShift.endTime}
                                    onChange={e => handleUpdateActiveShift('endTime', e.target.value)}
                                    className="border border-stone-300 rounded p-1 text-xs font-mono outline-none focus:border-[#8d6e63] bg-white w-20 text-center"
                                />
                                <button type="button" onClick={() => handleRemoveShift(activeShiftId)} className="text-rose-500 hover:text-rose-700 ml-2" title="Xóa ca này">
                                    <FiTrash2 size={15} />
                                </button>
                            </div>
                        ) : (
                            <span className="text-[10px] text-stone-400 italic">Nhấp vào ca trên bảng để sửa giờ hoặc xóa.</span>
                        )}
                    </div>

                </div>
            </form>
        </BaseModal>
    );
}