import { Outlet, Link, useLocation } from 'react-router-dom';
import { FiUser, FiCalendar, FiCreditCard, FiChevronLeft } from 'react-icons/fi';
import Header from '../components/Header';

export default function ProfileLayout() {
    const location = useLocation();

    return (
        // h-screen và overflow-hidden giúp giao diện vừa khít 100% màn hình
        <div className="h-screen w-full flex flex-col bg-stone-50 overflow-hidden">
            <Header />

            <div className="flex-1 w-full max-w-7xl mx-auto px-6 pt-24 pb-6 flex flex-col overflow-hidden">
                {/* NÚT QUAY VỀ */}
                <div className="mb-6 shrink-0">
                    <Link to="/" className="inline-flex items-center gap-2 text-stone-500 hover:text-[#8d6e63] transition-colors text-sm font-medium">
                        <FiChevronLeft size={18} /> Quay về trang chủ
                    </Link>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 flex-1 overflow-hidden">
                    {/* CỘT TRÁI: SIDEBAR CỐ ĐỊNH */}
                    <div className="w-full lg:w-1/4 shrink-0">
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100 flex flex-col gap-2">
                            <Link to="/profile" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${location.pathname === '/profile' ? 'bg-[#8d6e63] text-white shadow-md shadow-[#8d6e63]/20' : 'text-stone-600 hover:bg-stone-50 hover:text-[#8d6e63]'}`}>
                                <FiUser size={18} /> Thông tin cá nhân
                            </Link>
                            <Link to="/booking-history" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${location.pathname === '/booking-history' ? 'bg-[#8d6e63] text-white shadow-md shadow-[#8d6e63]/20' : 'text-stone-600 hover:bg-stone-50 hover:text-[#8d6e63]'}`}>
                                <FiCalendar size={18} /> Lịch sử đặt lịch
                            </Link>
                            <Link to="/payment-history" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${location.pathname === '/payment-history' ? 'bg-[#8d6e63] text-white shadow-md shadow-[#8d6e63]/20' : 'text-stone-600 hover:bg-stone-50 hover:text-[#8d6e63]'}`}>
                                <FiCreditCard size={18} /> Lịch sử thanh toán
                            </Link>
                        </div>
                    </div>

                    {/* CỘT PHẢI: NỘI DUNG (Có thanh cuộn riêng nếu form quá dài) */}
                    <div className="w-full lg:w-3/4 bg-white rounded-2xl shadow-sm border border-stone-100 overflow-y-auto">
                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
}