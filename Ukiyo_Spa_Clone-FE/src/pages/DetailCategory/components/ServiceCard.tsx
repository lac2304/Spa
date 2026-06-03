import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { generateSlug } from '../../../utils/stringUtils';

import noImageFallBack from "../../../assets/images/no-image.svg";
import type { Service, ServiceOption } from '../../../types';

type ServiceCardProps = {
    service: Service;
    categorySlug: string;
};

export default function ServiceCard({ service, categorySlug }: ServiceCardProps) {

    const getPriceDisplay = (options?: ServiceOption[] | null) => {
        if (!options || options.length === 0) return <span className="text-stone-400 text-xs font-medium italic">Đang cập nhật giá</span>;

        const prices = options.map(opt => opt.price);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);

        const format = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

        if (minPrice === maxPrice) {
            return <span className="font-bold text-[#8d6e63] text-sm">{format(minPrice)}</span>;
        }

        return (
            <span className="font-bold text-[#8d6e63] text-sm">
                {new Intl.NumberFormat('vi-VN').format(minPrice)} - {format(maxPrice)}
            </span>
        );
    };

    return (
        <Link
            to={`/dich-vu/${categorySlug}/${generateSlug(service.name)}`}
            className="group flex flex-col cursor-pointer h-full"
        >
            {/* Vùng Hình Ảnh */}
            <div className="w-full aspect-[4/5] bg-stone-100 rounded-3xl overflow-hidden mb-5 relative shadow-sm">
                <img
                    src={service.imageUrl}
                    alt={service.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = noImageFallBack; }}
                />

                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-500"></div>

                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <span className="bg-white/90 backdrop-blur-sm text-stone-800 text-[10px] font-bold uppercase tracking-widest px-5 py-2.5 rounded-full flex items-center gap-1.5 shadow-lg">
                        Khám phá <FiArrowRight size={12} />
                    </span>
                </div>
            </div>

            {/* Vùng Text */}
            <div className="flex flex-col gap-2 px-1 flex-1">
                <h3 className="text-lg font-serif text-stone-800 group-hover:text-[#8d6e63] transition-colors line-clamp-1 leading-snug">
                    {service.name.split('|')[0]}
                </h3>

                <p className="text-[13px] text-stone-500 line-clamp-2 leading-relaxed flex-1">
                    {service.description}
                </p>

                {/* Vùng Giá Tiền */}
                <div className="mt-2 pt-3 border-t border-stone-100 flex items-center justify-between">
                    {getPriceDisplay(service.options)}
                </div>
            </div>
        </Link>
    );
}