import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-[#f4f5f0] p-4">
            {/* Khung trắng chứa Form */}
            <div className="w-full max-w-md p-8 md:p-10 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
                {/* Logo nhỏ gọn cho trang đăng nhập */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-rose-800 tracking-wide font-serif">UkyoSpa</h1>
                    <p className="text-stone-500 text-sm mt-2">Đăng nhập để đặt lịch hẹn</p>
                </div>

                {/* Form Đăng nhập/Đăng ký sẽ hiển thị ở đây */}
                <Outlet />
            </div>
        </div>
    );
}