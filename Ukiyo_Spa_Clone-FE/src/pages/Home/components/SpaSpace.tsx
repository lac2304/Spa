import { useEffect, useState } from "react";

import ScrollReveal from "../../../components/ScrollReveal";

import spaceImg1 from "../../../assets/images/Home/space-1.png";
import spaceImg2 from "../../../assets/images/Home/space-2.png";
import spaceImg3 from "../../../assets/images/Home/space-3.png";
import spaceImg4 from "../../../assets/images/Home/space-4.png";
import spaceImg5 from "../../../assets/images/Home/space-5.png";

const spaceImages: string[] = [
    spaceImg1,
    spaceImg2,
    spaceImg3,
    spaceImg4,
    spaceImg5,
];

export default function SpaSpace() {
    // Khai báo kiểu số cho state currentIndex
    const [currentIndex, setCurrentIndex] = useState<number>(0);

    // Xử lý Timer tự động chuyển ảnh trong useEffect
    useEffect(() => {
        const timerId = setInterval(() => {
            setCurrentIndex((prevIndex) => (prevIndex + 1) % spaceImages.length);
        }, 4000);

        return () => clearInterval(timerId);
    }, []);

    return (
        <section className="w-full bg-stone-50 py-24 px-6 flex justify-center">
            <div className="max-w-7xl mx-auto flex flex-col items-center w-full">
                <ScrollReveal direction="down">
                    <h2 className="text-4xl md:text-5xl font-serif text-stone-900 mb-6 text-center">
                        Không Gian <span className="text-[#8d6e63]">Sang Trọng</span> & <span className="text-[#8d6e63]">Yên Tĩnh</span>
                    </h2>
                </ScrollReveal>

                <ScrollReveal direction="up" delay={200}>
                    <div className="w-full h-[650px] relative rounded-3xl overflow-hidden shadow-2xl">
                        {/* Hiển thị ảnh hiện tại */}
                        <img
                            src={spaceImages[currentIndex]}
                            alt={`UkyoSpa Space ${currentIndex + 1}`}
                            className="w-full h-full object-cover transition-opacity duration-700 ease-in-out"
                        />

                        {/* Dots điều khiển */}
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5 bg-white/40 backdrop-blur-sm px-4 py-2 rounded-full border border-stone-100">
                            {spaceImages.map((_, index) => (
                                <button
                                    key={index}
                                    className={`h-2.5 rounded-full transition-all duration-300
                                        ${index === currentIndex
                                            ? 'bg-[#2c3329] w-7'
                                            : 'bg-stone-100/70 hover:bg-stone-300 w-2.5'
                                        }`}
                                    onClick={() => setCurrentIndex(index)}
                                />
                            ))}
                        </div>
                    </div>
                </ScrollReveal>
            </div>
        </section>
    );
}