import { useState } from "react";
import ScrollReveal from "../../../components/ScrollReveal";

// Import ảnh nội bộ
import oilImg1 from "../../../assets/images/Home/huonglieu-1.png";
import oilImg2 from "../../../assets/images/Home/huonglieu-2.png";
import oilImg3 from "../../../assets/images/Home/huonglieu-3.png";
// src/assets/images/Categories/tam-tay.png
// --- ĐỊNH NGHĨA DỮ LIỆU ---
type OilData = {
    id: number;
    title: string;
    description: string;
    image: string;
};

const oilCollections: OilData[] = [
    {
        id: 1,
        title: "Thư giãn",
        description: "Mùi hương dịu nhẹ từ cam bergamot, hoa oải hương, trầm hương, cùng với những dưỡng chất từ hạnh nhân, vitamin E sẽ giúp cả cơ thể và tinh thần bạn được thư giãn.",
        image: oilImg1
    },
    {
        id: 2,
        title: "Woodland",
        description: "Làm mới làn da với tinh dầu tràm trà. Sự kết hợp giữa dầu jojoba, gỗ hồng và gỗ tuyết tùng giúp nuôi dưỡng làn da, đồng thời mang lại cảm giác thư giãn và xoa dịu tâm trí.",
        image: oilImg2
    },
    {
        id: 3,
        title: "Trái cây Nhiệt đới",
        description: "Lựa chọn tuyệt vời cho những ai đang bị đau nhức cơ nhờ độ ẩm nhẹ từ tinh dầu gừng & bưởi. Ngoài ra, mùi hương sảng khoái sẽ giúp bạn tràn đầy năng lượng sau liệu trình.",
        image: oilImg3
    }
];

/**
 * --- COMPONENT CON: OilCard ---
 */
function OilCard({ oil }: { oil: OilData }) {
    const [isFlipped, setIsFlipped] = useState<boolean>(false);

    return (
        <div
            className="relative w-full h-[480px] cursor-pointer group [perspective:1000px]"
            onClick={() => setIsFlipped(!isFlipped)}
        >
            <div
                className={`relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d] shadow-md hover:shadow-xl
                    ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`
                }
            >

                {/* --- MẶT TRƯỚC: ẢNH FULL CARD --- */}
                <div className="absolute inset-0 w-full h-full bg-white [backface-visibility:hidden] overflow-hidden rounded-sm">
                    <img
                        src={oil.image}
                        alt={oil.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute bottom-4 left-0 w-full text-center">
                        <span className="bg-white/80 text-stone-600 text-xs px-3 py-1 rounded-full uppercase tracking-widest backdrop-blur-sm">
                            Chạm để lật
                        </span>
                    </div>
                </div>

                {/* --- MẶT SAU: NỘI DUNG VĂN BẢN (Nền xám nhạt) --- */}
                <div className="absolute inset-0 w-full h-full bg-[#ebebeb] [backface-visibility:hidden] [transform:rotateY(180deg)] p-8 flex flex-col items-center justify-center text-center rounded-sm border border-stone-200">
                    <h3 className="text-2xl font-serif text-stone-800 mb-6 border-b border-stone-300 pb-4 w-full">
                        {oil.title}
                    </h3>
                    <p className="text-stone-600 text-base leading-relaxed text-justify">
                        {oil.description}
                    </p>
                </div>

            </div>
        </div>
    );
}

/**
 * --- COMPONENT CHÍNH ---
 */
export default function SignatureOils() {
    return (
        <div className="w-full py-24 bg-[#f4f5f0]">
            <div className="max-w-6xl mx-auto px-6">

                <ScrollReveal direction="down">
                    <h2 className="text-3xl md:text-4xl font-serif text-center text-stone-800 mb-16 tracking-wide">
                        Ra mắt Dầu Massage Ukiyo® Signature
                    </h2>
                </ScrollReveal>

                {/* Grid 3 cột xếp ngang trên máy tính */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                    {oilCollections.map((oil, index) => (
                        <ScrollReveal key={oil.id} direction="up" delay={200 * index}>
                            <OilCard oil={oil} />
                        </ScrollReveal>
                    ))}
                </div>

            </div>
        </div>
    );
}