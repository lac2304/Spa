import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { FiCheckCircle, FiHome, FiCalendar, FiAlertCircle } from 'react-icons/fi';
import { createCustomerBookingApi } from '../../services/clientApi';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

import Step1SelectService from './steps/Step1SelectService';
import Step2SelectTime from './steps/Step2SelectTime';
import Step3Review from './steps/Step3Review';

export interface BookingCartItem {
    serviceId: number;
    optionId: number;
    serviceName: string;
    optionName: string;
    duration: number;
    price: number;
    imageUrl?: string;
    staffId?: number | null;
    staffName?: string;
    startTime?: string;
}

export default function BookingFlow() {
    const navigate = useNavigate();
    const location = useLocation();
    const toast = useToast();
    const { clientUser } = useAuth();

    const [selectedServices, setSelectedServices] = useState<BookingCartItem[]>([]);
    const [currentStep, setCurrentStep] = useState(1);

    // CHÍNH LÀ 3 CÁI NÀY ĐÂY, TAO LỠ TAY XÓA MẤT LÀM NÓ ĐÉO LOAD ĐƯỢC STEP 2 VÀ 3
    const [bookingDate, setBookingDate] = useState<string>('');
    const [notes, setNotes] = useState<string>('');
    const [promotionCode, setPromotionCode] = useState<string>('');

    useEffect(() => {
        const autoData = location.state?.autoSelectedService;

        if (autoData && autoData.selectedOption) {
            const newItem: BookingCartItem = {
                serviceId: autoData.id,
                optionId: autoData.selectedOption.id,
                serviceName: autoData.name,
                optionName: autoData.selectedOption.optionName || `${autoData.selectedOption.durationMinutes} Phút`,
                duration: autoData.selectedOption.durationMinutes,
                price: autoData.selectedOption.price,
                imageUrl: autoData.imageUrl,
                staffId: null,
                staffName: '',
                startTime: ''
            };

            setSelectedServices(prev => {
                const isExisted = prev.some(item =>
                    item.serviceId === newItem.serviceId && item.optionId === newItem.optionId
                );
                if (isExisted) return prev;
                return [...prev, newItem];
            });

            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    const isCustomer = clientUser?.authorities?.includes('ROLE_CUSTOMER');

    const mutation = useMutation({
        mutationFn: (data: any) => createCustomerBookingApi(data),
        onSuccess: () => {
            toast.success("Đặt lịch thành công!");
            setCurrentStep(4);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Đặt lịch thất bại");
        }
    });

    if (!clientUser || !isCustomer) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f8f9f7] p-6">
                <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-sm border border-stone-100 text-center">
                    <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FiAlertCircle size={32} />
                    </div>
                    <h2 className="text-2xl font-serif font-bold text-stone-800 mb-4">Yêu cầu đăng nhập</h2>
                    <p className="text-stone-500 mb-8 leading-relaxed text-sm">
                        Vui lòng đăng nhập với tài khoản Khách hàng để sử dụng chức năng đặt lịch hẹn tại Ukiyo Spa.
                    </p>
                    <div className="flex flex-col gap-3">
                        <Link to="/login" className="w-full py-3 bg-[#8d6e63] text-white font-bold rounded-xl hover:bg-[#795d54] transition-all">
                            Đăng nhập ngay
                        </Link>
                        <Link to="/" className="w-full py-3 text-stone-400 font-medium hover:text-stone-600 transition-colors text-sm">
                            Quay lại trang chủ
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const handleNext = () => setCurrentStep(prev => prev + 1);
    const handleBack = () => setCurrentStep(prev => prev - 1);

    const handleConfirmBooking = () => {
        const bookingData = {
            note: notes || "Khách đặt từ website",
            promotionCode: promotionCode || null,
            bookingDate: bookingDate,
            details: selectedServices.map(item => ({
                serviceId: item.serviceId,
                optionId: item.optionId,
                staffId: item.staffId,
                startTime: item.startTime
            }))
        };
        mutation.mutate(bookingData);
    };

    return (
        /* Giữ nguyên khung ép màn hình 100vh và đệm pt-2 để ép sát lên trên */
        <div className="w-full flex flex-col bg-[#fcfaf8] overflow-hidden" style={{ height: 'calc(100vh - 80px)' }}>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full flex flex-col h-full pt-2 pb-2 overflow-hidden">

                {currentStep < 4 && (
                    <div className="flex items-center justify-center mb-2 shrink-0">
                        {[1, 2, 3].map((step) => (
                            <div key={step} className="flex items-center">
                                <div className={`w-9 h-9 text-sm rounded-full flex items-center justify-center font-bold transition-all duration-500 ${currentStep >= step ? 'bg-[#8d6e63] text-white shadow-md' : 'bg-white text-stone-300 border border-stone-100'
                                    }`}>
                                    {step}
                                </div>
                                {step < 3 && (
                                    <div className={`w-16 md:w-20 h-0.5 mx-2 transition-colors duration-500 ${currentStep > step ? 'bg-[#8d6e63]' : 'bg-stone-200'
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex-1 w-full overflow-hidden flex flex-col">
                    {currentStep === 1 && (
                        <Step1SelectService
                            cartItems={selectedServices}
                            setCartItems={setSelectedServices}
                            onNext={handleNext}
                            onClose={() => navigate(-1)}
                        />
                    )}
                    {currentStep === 2 && (
                        <Step2SelectTime
                            cartItems={selectedServices}
                            setCartItems={setSelectedServices}
                            bookingDate={bookingDate} // Truyền đúng state vào đây
                            setBookingDate={setBookingDate} // Truyền đúng state vào đây
                            onNext={handleNext}
                            onPrev={handleBack}
                        />
                    )}
                    {currentStep === 3 && (
                        <Step3Review
                            cartItems={selectedServices}
                            bookingDate={bookingDate} // Truyền đúng state vào đây
                            notes={notes} // Truyền đúng state vào đây
                            setNotes={setNotes} // Truyền đúng state vào đây
                            promotionCode={promotionCode} // Truyền đúng state vào đây
                            setPromotionCode={setPromotionCode} // Truyền đúng state vào đây
                            onConfirm={handleConfirmBooking}
                            onPrev={handleBack}
                            isSubmitting={mutation.isPending}
                        />
                    )}
                    {currentStep === 4 && (
                        <div className="flex-1 flex flex-col items-center justify-center bg-[#f8f9f7] p-6 text-center rounded-3xl">
                            <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-sm">
                                <FiCheckCircle size={40} />
                            </div>
                            <h2 className="text-3xl font-serif font-bold text-stone-800 mb-3">Đặt lịch thành công!</h2>
                            <p className="text-stone-600 max-w-md mb-8 leading-relaxed">
                                Cảm ơn bạn đã lựa chọn Ukiyo Spa. Thông tin lịch hẹn đã được ghi nhận.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                                <button onClick={() => navigate('/booking-history')} className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-white border border-stone-200 text-stone-700 font-bold rounded-xl hover:bg-stone-50 transition-colors">
                                    <FiCalendar /> Xem lịch hẹn
                                </button>
                                <Link to="/" className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#8d6e63] text-white font-bold rounded-xl hover:bg-[#795d54] transition-all">
                                    <FiHome /> Trang chủ
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}