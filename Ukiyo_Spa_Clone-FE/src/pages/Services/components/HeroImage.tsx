import { FiChevronDown } from 'react-icons/fi';

export default function HeroImage() {
    return (
        <div className="relative w-full h-[50vh] md:h-[60vh] min-h-[400px] flex flex-col items-center justify-center text-center overflow-hidden">
            {/* Background Image có lớp phủ tối màu */}
            <div
                className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2000&auto=format&fit=crop')" }}
            >
                <div className="absolute inset-0 bg-stone-900/50"></div>
            </div>

            {/* Nội dung Banner */}
            <div className="relative z-10 px-6 flex flex-col items-center animate-fade-in mt-10">
                <span className="text-stone-200 text-xs md:text-sm tracking-[0.4em] uppercase mb-4 font-bold">
                    Trải nghiệm tuyệt vời
                </span>
                <h1 className="text-5xl md:text-7xl font-serif text-white tracking-wide mb-6 drop-shadow-md">
                    Dịch vụ Spa
                </h1>
                <div className="w-20 h-[2px] bg-[#8d6e63] mx-auto mb-8"></div>
                <p className="text-stone-100 max-w-xl text-sm md:text-base leading-relaxed hidden md:block opacity-90">
                    Đánh thức vẻ đẹp tự nhiên và tìm lại sự cân bằng trong tâm hồn với các liệu trình chăm sóc chuyên sâu tại Ukiyo.
                </p>
            </div>

            {/* Mũi tên hiệu ứng nhảy */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
                <FiChevronDown className="text-3xl text-white/70 animate-bounce" />
            </div>
        </div>
    );
}