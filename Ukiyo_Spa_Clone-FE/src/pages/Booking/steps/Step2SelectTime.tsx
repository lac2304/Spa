import { useEffect, useMemo, useState } from 'react';
import { FiArrowLeft, FiX, FiCalendar, FiUsers, FiStar, FiChevronDown, FiCheck } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import { fetchAvailableTimesApi } from '../../../services/clientApi';
import type { BookingCartItem } from '../BookingFlow';
import noImageFallback from '../../../assets/images/no-image.svg';

type Props = {
    cartItems: BookingCartItem[];
    setCartItems: React.Dispatch<React.SetStateAction<BookingCartItem[]>>;
    bookingDate: string;
    setBookingDate: React.Dispatch<React.SetStateAction<string>>;
    onNext: () => void;
    onPrev: () => void;
};

const ServiceTimeSelector = ({
    item, index, bookingDate, onSelectTime
}: {
    item: BookingCartItem, index: number, bookingDate: string,
    onSelectTime: (idx: number, staffId: number | null, staffName: string, time: string) => void
}) => {
    const { data: availableStaffs, isLoading } = useQuery({
        queryKey: ['availableTimes', bookingDate, item.serviceId, item.optionId],
        queryFn: () => fetchAvailableTimesApi(bookingDate, item.serviceId, item.optionId),
        enabled: !!bookingDate,
    });

    if (!bookingDate) return null;

    if (isLoading) {
        return (
            <div className="py-10 flex flex-col items-center justify-center text-stone-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800 mb-3"></div>
                <span className="text-sm font-medium">Đang tìm giờ trống...</span>
            </div>
        );
    }

    if (!availableStaffs || availableStaffs.length === 0) {
        return (
            <div className="py-6 px-4 text-center text-sm text-rose-500 font-medium bg-rose-50 rounded-xl border border-rose-100">
                Rất tiếc, không còn khung giờ trống nào trong ngày này. Vui lòng chọn ngày khác.
            </div>
        );
    }

    const allTimeSlots = Array.from(new Set(availableStaffs.flatMap(s => s.availableTimeSlots))).sort();

    return (
        <div className="space-y-3 mt-2">
            {allTimeSlots.length > 0 && (
                <div className={`p-4 rounded-xl border transition-all duration-300 ${item.staffId === null ? 'bg-stone-50 border-stone-300' : 'bg-white border-stone-100 hover:border-stone-300 hover:shadow-sm'}`}>
                    <div className="flex items-center gap-3.5 mb-4">
                        <div className="w-12 h-12 rounded-full bg-[#f4f5f0] text-[#8d6e63] flex items-center justify-center shrink-0 border border-[#8d6e63]/20">
                            <FiUsers size={22} />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-sm text-stone-800 line-clamp-1">Bất kỳ nhân viên nào</span>
                            <span className="text-[11px] font-medium text-stone-500 mt-0.5">Thời gian linh hoạt, Spa sẽ tự sắp xếp</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                        {allTimeSlots.map(time => {
                            const isSelected = item.staffId === null && item.startTime === time;
                            return (
                                <button
                                    key={`any-${time}`}
                                    onClick={() => onSelectTime(index, null, 'Spa tự xếp', time)}
                                    className={`px-4 py-2 rounded-lg text-sm transition-all duration-200 ${isSelected ? 'bg-black text-white font-bold shadow-md scale-105' : 'bg-white border border-stone-200 text-stone-700 font-medium hover:border-stone-400 hover:bg-stone-50'}`}
                                >
                                    {time}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {availableStaffs.map(staff => {
                const isThisStaffSelected = item.staffId === staff.staffId;
                return (
                    <div key={staff.staffId} className={`p-4 rounded-xl border transition-all duration-300 ${isThisStaffSelected ? 'bg-stone-50 border-stone-300' : 'bg-white border-stone-100 hover:border-stone-300 hover:shadow-sm'}`}>
                        <div className="flex items-center gap-3.5 mb-4">
                            <img src={staff.staffImage || noImageFallback} alt={staff.staffName} className="w-12 h-12 rounded-full object-cover border border-stone-200 shrink-0 shadow-sm" />
                            <div className="flex flex-col">
                                <span className="font-bold text-sm text-stone-800 line-clamp-1">{staff.staffName}</span>
                                <span className="text-[11px] font-medium text-[#8d6e63] mt-0.5 flex items-center gap-1"><FiStar size={10} /> {staff.specialty || 'Kỹ thuật viên Spa'}</span>
                            </div>
                        </div>

                        {staff.availableTimeSlots.length === 0 ? (
                            <p className="text-[11px] font-medium text-stone-400 italic bg-white border border-stone-100 px-3 py-2 rounded-lg w-max">Nhân viên này đã kín lịch.</p>
                        ) : (
                            <div className="flex flex-wrap gap-2.5">
                                {staff.availableTimeSlots.map(time => {
                                    const isSelected = item.staffId === staff.staffId && item.startTime === time;
                                    return (
                                        <button
                                            key={time}
                                            onClick={() => onSelectTime(index, staff.staffId, staff.staffName, time)}
                                            className={`px-4 py-2 rounded-lg text-sm transition-all duration-200 ${isSelected ? 'bg-black text-white font-bold shadow-md scale-105' : 'bg-white border border-stone-200 text-stone-700 font-medium hover:border-stone-400 hover:bg-stone-50'}`}
                                        >
                                            {time}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default function Step2SelectTime({ cartItems, setCartItems, bookingDate, setBookingDate, onNext, onPrev }: Props) {

    const [expandedIndex, setExpandedIndex] = useState<number>(0);

    const next14Days = useMemo(() => {
        const days = [];
        const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        for (let i = 0; i < 14; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');

            days.push({
                dateString: `${year}-${month}-${day}`,
                dayOfWeek: i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : dayNames[d.getDay()],
                dayOfMonth: d.getDate(),
                monthName: `Tháng ${d.getMonth() + 1}`
            });
        }
        return days;
    }, []);

    useEffect(() => {
        if (!bookingDate) {
            setBookingDate(next14Days[0].dateString);
        }
    }, [bookingDate, next14Days, setBookingDate]);

    const handleSelectTime = (index: number, staffId: number | null, staffName: string, startTime: string) => {
        const newCart = [...cartItems];
        newCart[index].staffId = staffId;
        newCart[index].staffName = staffName;
        newCart[index].startTime = startTime;
        setCartItems(newCart);

        if (index < cartItems.length - 1) {
            setExpandedIndex(index + 1);
        } else {
            setExpandedIndex(-1);
        }
    };

    const handleDateChange = (date: string) => {
        setBookingDate(date);
        const clearedCart = cartItems.map(item => ({ ...item, staffId: undefined, staffName: undefined, startTime: undefined }));
        setCartItems(clearedCart);
        setExpandedIndex(0);
    };

    const toggleExpand = (index: number) => {
        setExpandedIndex(prev => prev === index ? -1 : index);
    };

    const isStepValid = cartItems.length > 0 && cartItems.every(item => item.staffId !== undefined && item.startTime !== undefined) && bookingDate !== '';
    const totalPrice = cartItems.reduce((sum, item) => sum + item.price, 0);
    const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="flex flex-col h-full bg-[#f8f9f7]">
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-stone-200 shrink-0">
                <button onClick={onPrev} className="p-2 border border-stone-200 rounded-full hover:bg-stone-50 transition-colors">
                    <FiArrowLeft size={18} className="text-stone-600" />
                </button>
                <h1 className="text-lg font-bold text-stone-800">Time & Professional</h1>
                <button onClick={onPrev} className="p-2 border border-stone-200 rounded-full hover:bg-stone-50 transition-colors opacity-0 pointer-events-none">
                    <FiX size={18} />
                </button>
            </div>

            <div className="flex-1 overflow-hidden flex w-full max-w-[1150px] mx-auto p-4 md:p-6 gap-6 md:gap-8">

                <div className="flex-1 flex flex-col min-h-0 min-w-0">
                    <div className="bg-white pt-5 pb-3 rounded-2xl border border-stone-200 shadow-sm shrink-0 mb-6 overflow-hidden">
                        <div className="px-5 mb-4">
                            <h2 className="text-sm font-bold text-stone-800 flex items-center gap-2"><FiCalendar className="text-[#8d6e63]" /> Chọn ngày hẹn</h2>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-4 -mx-5 px-5 custom-scrollbar [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:bg-stone-300">
                            {next14Days.map((day) => {
                                const isSelected = bookingDate === day.dateString;
                                return (
                                    <button
                                        key={day.dateString}
                                        onClick={() => handleDateChange(day.dateString)}
                                        className={`flex flex-col items-center justify-center shrink-0 min-w-[70px] h-[84px] rounded-xl border transition-all ${isSelected ? 'bg-black text-white border-black shadow-md' : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400 hover:shadow-sm'}`}
                                    >
                                        <span className={`text-[11px] font-bold uppercase tracking-wider ${isSelected ? 'text-stone-300' : 'text-stone-400'}`}>{day.dayOfWeek}</span>
                                        <span className="text-2xl font-bold mt-0.5">{day.dayOfMonth}</span>
                                    </button>
                                );
                            })}
                            <div className="min-w-[1px] shrink-0"></div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                        {cartItems.map((item, index) => {
                            const isExpanded = expandedIndex === index;
                            const isCompleted = item.staffId !== undefined && item.startTime !== undefined;

                            return (
                                <div key={`${item.optionId}-${index}`} className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden transition-all duration-300">

                                    <div
                                        onClick={() => toggleExpand(index)}
                                        className={`p-5 cursor-pointer flex items-center justify-between transition-colors hover:bg-stone-50 ${isExpanded ? 'border-b border-stone-100 bg-stone-50/30' : ''}`}
                                    >
                                        <div className="flex items-start gap-3.5">
                                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 shadow-sm transition-colors ${isCompleted ? 'bg-green-500 text-white' : 'bg-[#8d6e63] text-white'}`}>
                                                {isCompleted ? <FiCheck size={14} /> : index + 1}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-stone-800 text-base leading-tight">
                                                    {item.serviceName.split('|')[0].trim()}
                                                </h3>

                                                {!isExpanded && isCompleted ? (
                                                    <p className="text-xs text-[#8d6e63] mt-1.5 font-bold flex items-center gap-1.5">
                                                        <FiCheck size={14} /> Đã chọn: {item.startTime} • {item.staffName}
                                                    </p>
                                                ) : (
                                                    <p className="text-xs text-stone-500 mt-1.5 flex items-center gap-1.5 font-medium">
                                                        {/* Thông minh: Nếu optionName khác duration thì hiển thị thêm duration */}
                                                        {item.optionName} {item.optionName !== `${item.duration} phút` && `• ${item.duration} phút`}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-stone-400 shrink-0 ml-4">
                                            <FiChevronDown className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} size={20} />
                                        </div>
                                    </div>

                                    {isExpanded && (
                                        <div className="p-5 bg-white animate-fade-in">
                                            <ServiceTimeSelector
                                                item={item}
                                                index={index}
                                                bookingDate={bookingDate}
                                                onSelectTime={handleSelectTime}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="hidden lg:block w-[360px] shrink-0">
                    <div className="bg-white border border-stone-200 rounded-2xl shadow-sm flex flex-col h-fit max-h-full sticky top-0">

                        <div className="p-6 border-b border-stone-100 flex gap-4 items-center">
                            <img src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=150&auto=format&fit=crop" alt="Spa Logo" className="w-14 h-14 rounded-lg object-cover shadow-sm border border-stone-100" />
                            <div>
                                <h3 className="font-bold text-stone-900 text-sm">Ukiyo Spa Premium</h3>
                                <p className="text-xs font-medium text-stone-500 mt-1 capitalize">
                                    {bookingDate ? new Date(bookingDate).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Chưa chọn ngày'}
                                </p>
                            </div>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar max-h-[380px]">
                            <div className="space-y-6">
                                {cartItems.map(item => (
                                    <div key={item.optionId} className="flex justify-between items-start gap-4">
                                        <div className="flex flex-col text-sm">
                                            <span className="font-bold text-stone-800 line-clamp-2">
                                                {item.serviceName.split('|')[0].trim()}
                                            </span>

                                            <span className="text-[11px] text-stone-500 mt-1 uppercase tracking-wider font-bold">
                                                {/* Thông minh: Nếu optionName khác duration thì hiển thị thêm duration */}
                                                {item.optionName} {item.optionName !== `${item.duration} phút` && `• ${item.duration} phút`}
                                            </span>
                                            {item.startTime && item.staffName ? (
                                                <span className="text-[#8d6e63] font-bold block mt-1.5 text-xs bg-[#8d6e63]/10 w-max px-2 py-1 rounded">
                                                    {item.startTime} • {item.staffName}
                                                </span>
                                            ) : (
                                                <span className="text-rose-500 font-medium block mt-1.5 text-xs">Chưa chọn giờ</span>
                                            )}
                                        </div>
                                        <span className="font-bold text-stone-800 whitespace-nowrap text-sm">{formatPrice(item.price)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-6 border-t border-stone-100 bg-stone-50/50 rounded-b-2xl">
                            <div className="flex justify-between items-center mb-6">
                                <span className="font-bold text-stone-800">Tổng cộng</span>
                                <span className="font-bold text-xl text-stone-900">{formatPrice(totalPrice)}</span>
                            </div>
                            <button
                                onClick={onNext}
                                disabled={!isStepValid}
                                className="w-full py-4 bg-black text-white font-bold rounded-xl hover:bg-stone-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-md"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}