// src/pages/Home/components/Testimonials.tsx
import ScrollReveal from "../../../components/ScrollReveal";

// --- BƯỚC 1: IMPORT ẢNH NỘI BỘ ---
// Sử dụng đuôi .jpg theo file bạn đã tải lên
import avatar1 from '../../../assets/images/Home/avatar-1.png';
import avatar2 from '../../../assets/images/Home/avatar-2.png';
import avatar3 from '../../../assets/images/Home/avatar-3.png';
import avatar4 from '../../../assets/images/Home/avatar-4.png';

// KHAI BÁO KIỂU DỮ LIỆU 
type Testimonial = {
    id: number;
    title: string;
    name: string;
    content: string;
    avatar: string;
};

// DỮ LIỆU ĐÁNH GIÁ 
const reviews: Testimonial[] = [
    {
        id: 1,
        title: '"Tôi yêu Ukiyo® Spa"',
        name: "- Lorena J -",
        content: "Tôi rất thích Ukiyo® Spa! Các bạn Kỹ thuật viên ở đây rất dễ thương và kỹ thuật massage rất tốt.",
        avatar: avatar1
    },
    {
        id: 2,
        title: '"Nhất định phải đến!"',
        name: "- Anna C -",
        content: "Dịch vụ tắm tẩy trái cây thật tuyệt vời, da tôi mịn hơn hẳn sau liệu trình. Tôi cũng trải nghiệm dịch vụ Massage 4 tay thư giãn đến nỗi tôi ngủ gật vài lần!",
        avatar: avatar2
    },
    {
        id: 3,
        title: '"Nhất định sẽ quay lại"',
        name: "- Grace H -",
        content: "Khi bước vào Ukiyo® Spa, bầu không khí giúp bạn thư giãn ngay lập tức. Đó không chỉ là một buổi massage mà còn mang lại cho tôi một trải nghiệm tuyệt vời.",
        avatar: avatar3
    },
    {
        id: 4,
        title: '"Trải nghiệm tuyệt vời"',
        name: "- Julia N -",
        content: "Không còn gì phải bàn cãi về chất lượng dịch vụ ở đây. Một trải nghiệm tuyệt vời từ đầu đến cuối!",
        avatar: avatar4
    }
];

export default function Testimonials() {
    return (
        <section className="w-full py-24 bg-[#f4f5f0]">
            <div className="max-w-7xl mx-auto px-6">

                {/* Phần Tiêu đề */}
                <div className="flex flex-col items-center text-center mb-16">
                    <ScrollReveal direction="down">
                        <h2 className="text-3xl md:text-5xl font-serif text-stone-800 tracking-wide mb-6">
                            Trải nghiệm của khách hàng
                        </h2>
                        {/* Đường kẻ ngang trang trí */}
                        <div className="w-24 h-[1px] bg-[#8d6e63] mx-auto"></div>
                    </ScrollReveal>
                </div>

                {/* Lưới chứa 4 thẻ đánh giá */}
                {/* Trên điện thoại (1 cột) -> Tablet (2 cột) -> Desktop (4 cột) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {reviews.map((review, index) => (
                        <ScrollReveal key={review.id} direction="up" delay={150 * index}>
                            <div className="bg-white p-8 flex flex-col items-center text-center shadow-md rounded-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-xl h-full border border-stone-100">

                                {/* Ảnh đại diện */}
                                <div className="w-28 h-28 mb-6 rounded-full overflow-hidden border-4 border-[#f4f5f0] shadow-sm">
                                    <img
                                        src={review.avatar}
                                        alt={review.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                {/* Tiêu đề đánh giá */}
                                <h3 className="text-xl font-serif text-[#8d6e63] mb-3 font-semibold leading-snug">
                                    {review.title}
                                </h3>

                                {/* Tên khách hàng */}
                                <p className="text-stone-400 text-sm mb-5 font-medium tracking-wider uppercase">
                                    {review.name}
                                </p>

                                {/* Nội dung đánh giá */}
                                <p className="text-stone-600 text-sm leading-relaxed text-justify">
                                    {review.content}
                                </p>
                            </div>
                        </ScrollReveal>
                    ))}
                </div>
            </div>
        </section>
    );
}