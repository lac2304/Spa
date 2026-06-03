import { useState, useEffect } from 'react';
import { FiArrowLeft, FiX, FiPlus, FiCheck, FiClock } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import { fetchBookingCategoriesApi } from '../../../services/clientApi';
import type { BookingCartItem } from '../BookingFlow';
import type { Category, Service, ServiceOption } from '../../../types';

type Props = {
    cartItems: BookingCartItem[];
    setCartItems: React.Dispatch<React.SetStateAction<BookingCartItem[]>>;
    onNext: () => void;
    onClose: () => void;
};

export default function Step1SelectService({ cartItems, setCartItems, onNext, onClose }: Props) {
    const { data: categories, isLoading } = useQuery<Category[]>({
        queryKey: ['bookingCategories'],
        queryFn: fetchBookingCategoriesApi
    });

    const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);

    useEffect(() => {
        if (categories && categories.length > 0 && !activeCategoryId) {
            setActiveCategoryId(categories[0].id);
        }
    }, [categories, activeCategoryId]);

    const activeCategory = categories?.find(cat => cat.id === activeCategoryId);
    const services = activeCategory?.services || [];

    const toggleItem = (service: Service, option: ServiceOption) => {
        const exists = cartItems.find(item => item.optionId === option.id);
        if (exists) {
            setCartItems(cartItems.filter(item => item.optionId !== option.id));
        } else {
            setCartItems([...cartItems, {
                serviceId: service.id,
                optionId: option.id!,
                serviceName: service.name,
                optionName: option.optionName || `${option.durationMinutes} phút`,
                duration: option.durationMinutes,
                price: option.price,
                imageUrl: service.imageUrl
            }]);
        }
    };

    const totalPrice = cartItems.reduce((sum, item) => sum + item.price, 0);
    const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="flex flex-col h-full bg-[#f8f9f7]">
            {/* TOP NAVIGATION */}
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-stone-200 shrink-0">
                <button onClick={onClose} className="p-2 border border-stone-200 rounded-full hover:bg-stone-50 transition-colors">
                    <FiArrowLeft size={18} className="text-stone-600" />
                </button>
                <h1 className="text-lg font-bold text-stone-800">Services</h1>
                <button onClick={onClose} className="p-2 border border-stone-200 rounded-full hover:bg-stone-50 transition-colors">
                    <FiX size={18} className="text-stone-600" />
                </button>
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-1 overflow-hidden flex w-full max-w-[1150px] mx-auto p-4 md:p-6 gap-6 md:gap-8">

                {/* === CỘT TRÁI === */}
                <div className="flex-1 flex flex-col min-h-0 min-w-0">

                    <div className="bg-white pt-5 pb-3 rounded-2xl border border-stone-200 shadow-sm shrink-0 mb-6 overflow-hidden">
                        <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 custom-scrollbar [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:bg-stone-300">
                            {categories?.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategoryId(cat.id)}
                                    className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${activeCategoryId === cat.id ? 'bg-black text-white border-black shadow-md' : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'}`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                            <div className="min-w-[1px] shrink-0"></div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-5 pr-2 custom-scrollbar">
                        {isLoading ? (
                            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800"></div></div>
                        ) : services.length === 0 ? (
                            <div className="text-center py-20 text-stone-500 font-medium">Chưa có dịch vụ nào trong danh mục này.</div>
                        ) : (
                            services.map(service => (
                                <div key={service.id} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm transition-all hover:shadow-md">

                                    <div className="mb-4">
                                        <h3 className="font-bold text-stone-800 text-lg leading-tight">{service.name.split('|')[0].trim()}</h3>
                                        {service.description && (
                                            <p className="text-[13px] text-stone-500 mt-1.5 leading-relaxed line-clamp-2">{service.description}</p>
                                        )}
                                    </div>

                                    {!service.options || service.options.length === 0 ? (
                                        <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 text-center">
                                            <p className="text-[13px] text-stone-500 font-medium italic">Đang cập nhật gói giá...</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-3">
                                            {service.options.map(option => {
                                                const isSelected = !!cartItems.find(item => item.optionId === option.id);
                                                const optName = option.optionName || `${option.durationMinutes} phút`;

                                                return (
                                                    <div
                                                        key={option.id}
                                                        onClick={() => toggleItem(service, option)}
                                                        className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-200 ${isSelected ? 'border-[#6c5ce7] bg-[#f8f7ff] shadow-[0_0_0_1px_#6c5ce7]' : 'border-stone-100 bg-stone-50/50 hover:border-stone-300 hover:bg-white'}`}
                                                    >
                                                        <div className="flex flex-col gap-1 pr-4">
                                                            <span className="font-bold text-sm text-stone-800">{optName}</span>
                                                            <span className="text-xs font-medium text-stone-500 flex items-center gap-1.5">
                                                                <FiClock size={12} />
                                                                {Math.floor(option.durationMinutes / 60) > 0 ? `${Math.floor(option.durationMinutes / 60)}h ` : ''}
                                                                {option.durationMinutes % 60 > 0 ? `${option.durationMinutes % 60}m` : ''}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-4 shrink-0">
                                                            <span className="font-bold text-stone-800">{formatPrice(option.price)}</span>
                                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-[#6c5ce7] text-white' : 'border border-stone-300 text-stone-300'}`}>
                                                                {isSelected ? <FiCheck size={14} /> : <FiPlus size={14} />}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* === CỘT PHẢI: GIỎ HÀNG === */}
                <div className="hidden lg:block w-[360px] shrink-0">
                    <div className="bg-white border border-stone-200 rounded-2xl shadow-sm flex flex-col h-fit max-h-full sticky top-0">

                        <div className="p-6 border-b border-stone-100 flex gap-4 items-center">
                            <img src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=150&auto=format&fit=crop" alt="Spa Logo" className="w-14 h-14 rounded-lg object-cover shadow-sm border border-stone-100" />
                            <div>
                                <h3 className="font-bold text-stone-900 text-sm">Ukiyo Spa Premium</h3>
                                <div className="flex items-center gap-1 text-xs font-bold text-stone-800 mt-1">
                                    <span>5.0</span>
                                    <span className="flex text-yellow-400 text-[10px]">★★★★★</span>
                                    <span className="text-stone-400 font-normal">(1,133)</span>
                                </div>
                                <p className="text-xs text-stone-500 mt-1 line-clamp-1">165 Dinh Tien Hoang, Tan Dinh Ward...</p>
                            </div>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar max-h-[380px]">
                            {cartItems.length === 0 ? (
                                <p className="text-sm text-stone-400 text-center py-10 font-medium">Bạn chưa chọn dịch vụ nào.</p>
                            ) : (
                                <div className="space-y-6">
                                    {cartItems.map(item => (
                                        <div key={item.optionId} className="flex justify-between items-start gap-4">
                                            <div className="flex flex-col text-sm">
                                                <span className="font-bold text-stone-800 line-clamp-2">{item.serviceName.split('|')[0].trim()}</span>
                                                <span className="text-xs font-medium text-stone-500 mt-1">
                                                    {/* Nếu optionName khác duration thì mới hiển thị thêm duration */}
                                                    {item.optionName} {item.optionName !== `${item.duration} phút` && `• ${item.duration} phút`}
                                                </span>
                                            </div>
                                            <span className="font-bold text-stone-800 whitespace-nowrap text-sm">{formatPrice(item.price)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-stone-100 bg-stone-50/50 rounded-b-2xl">
                            <div className="flex justify-between items-center mb-6">
                                <span className="font-bold text-stone-800">Tổng cộng</span>
                                <span className="font-bold text-xl text-stone-900">{formatPrice(totalPrice)}</span>
                            </div>
                            <button
                                onClick={onNext}
                                disabled={cartItems.length === 0}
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