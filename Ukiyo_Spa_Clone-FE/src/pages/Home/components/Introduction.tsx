import ScrollReveal from "../../../components/ScrollReveal";

export default function Introduction() {
    return (
        <section className="w-full bg-stone-50 py-24 px-6 flex justify-center">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
                <ScrollReveal direction="left" delay={100}>
                    <div className="w-full md:w-1/2 flex flex-col items-start text-left">
                        <span className="text-[#8d6e63] font-medium text-lg mb-2">Về Chúng Tôi</span>
                        <h2 className="text-4xl md:text-5xl font-serif text-stone-900 leading-tight mb-8">
                            Hành Trình <span className="font-bold text-[#5d4037]">Nuôi Dưỡng</span> Tâm Hồn
                        </h2>
                        <p className="text-stone-600 text-lg leading-relaxed mb-8 text-justify">
                            UkyoSpa được thành lập với sứ mệnh mang đến những giải pháp chăm sóc sức khỏe và làm đẹp toàn diện, giúp bạn giải tỏa căng thẳng và tái tạo năng lượng.
                        </p>
                    </div>
                </ScrollReveal>

                <ScrollReveal direction="right" delay={300}>
                    <div className="w-full md:w-1/2 flex-grow">
                        {/* Dòng thời gian / Mốc lịch sử */}
                        <div className="border-l-4 border-[#8d6e63] pl-10 space-y-12">
                            <div className="relative hover:-translate-y-2 transition-transform duration-300">
                                <div className="absolute -left-[54px] h-10 w-10 rounded-full bg-[#8d6e63] text-white flex items-center justify-center font-bold text-lg shadow-lg">1</div>
                                <h4 className="text-2xl font-serif text-stone-900 mb-2">Thành Lập (2018)</h4>
                                <p className="text-stone-600">Mở cửa cơ sở đầu tiên tại trung tâm thành phố, chuyên về massage truyền thống.</p>
                            </div>
                            <div className="relative hover:-translate-y-2 transition-transform duration-300 delay-100">
                                <div className="absolute -left-[54px] h-10 w-10 rounded-full bg-[#8d6e63] text-white flex items-center justify-center font-bold text-lg shadow-lg">2</div>
                                <h4 className="text-2xl font-serif text-stone-900 mb-2">Mở Rộng Dịch Vụ (2020)</h4>
                                <p className="text-stone-600">Giới thiệu các liệu trình chăm sóc da mặt chuyên sâu và tắm tẩy cơ thể tự nhiên.</p>
                            </div>
                            <div className="relative hover:-translate-y-2 transition-transform duration-300 delay-200">
                                <div className="absolute -left-[54px] h-10 w-10 rounded-full bg-[#8d6e63] text-white flex items-center justify-center font-bold text-lg shadow-lg">3</div>
                                <h4 className="text-2xl font-serif text-stone-900 mb-2">Đối Tác Chiến Lược (2022)</h4>
                                <p className="text-stone-600">Hợp tác với các thương hiệu tinh dầu hữu cơ cao cấp quốc tế.</p>
                            </div>
                        </div>
                    </div>
                </ScrollReveal>
            </div>
        </section>
    );
}