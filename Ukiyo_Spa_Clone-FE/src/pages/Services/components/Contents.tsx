import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

import Loading from "../../../components/Loading";
import ScrollReveal from "../../../components/ScrollReveal";
import { useCategories } from "../../../hooks/useCategories";
import { generateSlug } from "../../../utils/stringUtils";

import type { Category } from '../../../types';

export default function Contents() {
    const { data: categories, isLoading, isError } = useCategories();

    if (isError) {
        return <div className="py-32 text-center text-rose-500 font-medium">Đã có lỗi xảy ra khi tải dữ liệu!</div>;
    }

    return (
        <div className="w-full bg-[#fcfaf8] py-24 md:py-32">
            <div className="max-w-6xl mx-auto px-6 lg:px-8 flex flex-col gap-24 md:gap-32">
                {isLoading ? (
                    <div className="py-20"><Loading /></div>
                ) : (
                    categories?.map((category: Category, index: number) => {
                        const isEven = index % 2 === 0;
                        const indexStr = index + 1 < 10 ? `0${index + 1}` : index + 1;

                        return (
                            <ScrollReveal key={category.id} direction="up" delay={100}>
                                {/* Từng dòng category: Gap-12 tới 24 để tách bạch giữa Ảnh và Chữ */}
                                <div className={`flex flex-col ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-12 lg:gap-24`}>

                                    {/* CỘT HÌNH ẢNH */}
                                    <div className="w-full md:w-1/2 relative group">
                                        {/* Khung viền trang trí lệch ra ngoài */}
                                        <div className={`absolute inset-0 border border-[#8d6e63]/40 rounded-3xl ${isEven ? 'translate-x-4 translate-y-4' : '-translate-x-4 translate-y-4'} transition-transform duration-700 group-hover:translate-x-6 group-hover:translate-y-6`}></div>

                                        {/* Khung chứa ảnh (bo góc siêu to 3xl, có bóng đổ) */}
                                        <div className="relative rounded-3xl shadow-xl overflow-hidden aspect-[4/3] bg-stone-200 z-10">
                                            <img
                                                src={category.heroImageUrl}
                                                alt={category.name}
                                                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                                                onError={(e) => {
                                                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=1000&auto=format&fit=crop';
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* CỘT NỘI DUNG CHỮ */}
                                    <div className="w-full md:w-1/2 flex flex-col justify-center py-6">

                                        {/* Tag số thứ tự (01, 02,...) */}
                                        <div className="flex items-center gap-4 mb-6">
                                            <span className="text-[#8d6e63] font-bold text-sm tracking-[0.3em]">
                                                {indexStr}
                                            </span>
                                            <div className="w-12 h-px bg-[#8d6e63]"></div>
                                        </div>

                                        <h3 className="text-4xl lg:text-5xl font-serif text-stone-800 mb-6 leading-tight">
                                            {category.name}
                                        </h3>

                                        <p className="text-stone-500 text-base leading-relaxed mb-10 text-justify">
                                            {category.description}
                                        </p>

                                        <div>
                                            <Link
                                                to={`/dich-vu/${generateSlug(category.name)}`}
                                                className="inline-flex items-center gap-3 bg-transparent hover:bg-[#8d6e63] text-[#8d6e63] hover:text-white border border-[#8d6e63] px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 group/btn"
                                            >
                                                Khám phá ngay <FiArrowRight size={16} className="transform group-hover/btn:translate-x-1 transition-transform duration-300" />
                                            </Link>
                                        </div>
                                    </div>

                                </div>
                            </ScrollReveal>
                        );
                    })
                )}
            </div>
        </div>
    );
}