import React, { useState } from "react";
import ScrollReveal from "../../../components/ScrollReveal";

export default function Welcome() {
    const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

    // Định nghĩa kiểu cho sự kiện MouseMove 
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setMousePos({ x, y });
    };

    return (
        <section className="w-full bg-[#f6f5f2] py-24 md:py-32 px-6 flex justify-center">
            <ScrollReveal direction="up" delay={100}>
                <div
                    className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16 overflow-hidden rounded-3xl bg-white shadow-xl p-10 md:p-16"
                    onMouseMove={handleMouseMove} // Gắn sự kiện
                >
                    {/* Cột chữ */}
                    <div className="w-full md:w-1/2 flex flex-col items-start text-left">
                        <span className="text-[#8d6e63] font-medium text-lg mb-2">UkiyoSpa</span>
                        <h1 className="text-4xl md:text-5xl font-serif text-stone-900 leading-tight mb-6">
                            Khám phá <br /> vẻ đẹp <span className="font-bold text-[#5d4037]">Tự nhiên</span>
                        </h1>
                        <p className="text-stone-600 text-lg leading-relaxed mb-10 text-justify">
                            Chào mừng bạn đến với UkyoSpa, nơi hội tụ tinh hoa của sự thư giãn và làm đẹp tự nhiên. Chúng tôi tự hào mang đến những liệu trình spa đẳng cấp, được thiết kế riêng để đánh thức mọi giác quan và nuông chiều cơ thể bạn.
                        </p>
                        <button className="bg-[#2c3329] hover:bg-black text-white px-10 py-4 rounded-full text-md font-semibold transition-all duration-300 shadow-md hover:-translate-y-1">
                            Đặt lịch ngay
                        </button>
                    </div>

                    {/* Cột ảnh với hiệu ứng transform-origin động */}
                    <div className="w-full md:w-1/2 h-[450px] relative rounded-2xl overflow-hidden group">
                        <img
                            src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=1000&auto=format&fit=crop"
                            alt="Welcome to UkyoSpa"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            style={{
                                transformOrigin: `${mousePos.x}% ${mousePos.y}%`
                            }}
                        />
                        {/* Overlay mờ nhẹ */}
                        <div className="absolute inset-0 bg-stone-900/10 group-hover:bg-stone-900/0 transition-colors"></div>
                    </div>
                </div>
            </ScrollReveal>
        </section>
    );
}