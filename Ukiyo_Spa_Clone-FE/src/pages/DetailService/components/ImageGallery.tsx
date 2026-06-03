import { useState, useEffect } from 'react';

import type { ServiceGallery } from '../../../types';

type ImageGalleryProps = {
    serviceName: string;
    imageUrl: string;
    gallery?: ServiceGallery[] | null;
};

export default function ImageGallery({ serviceName, imageUrl, gallery }: ImageGalleryProps) {
    const [mainImage, setMainImage] = useState<string>(imageUrl);

    useEffect(() => {
        setMainImage(imageUrl);
    }, [imageUrl]);

    const galleryUrls = gallery ? gallery.map(item => item.imageUrl) : [];
    const allImages = [imageUrl, ...galleryUrls].filter(Boolean);

    return (
        // YÊU CẦU 3: Thêm 'sticky top-20 z-10' (top-20 ~ 80px là vừa vặn nếu header cao 60px)
        // Điều chỉnh md:flex-row-reverse để đưa thumbs sang trái, ảnh lớn sang phải trên desktop
        <div className="w-full md:w-1/2 flex flex-col md:flex-row-reverse gap-4 sticky top-20 z-10 self-start">

            {/* Ảnh Lớn */}
            {/* Trên desktop (md:) chiếm 4/5 chiều rộng */}
            <div className="w-full md:w-4/5 aspect-square bg-stone-200 rounded-sm overflow-hidden relative shadow-sm">
                <img
                    src={mainImage}
                    alt={serviceName}
                    className="w-full h-full object-cover transition-opacity duration-500"
                />
                <div className="absolute bottom-4 left-6 text-white/80 font-serif text-3xl tracking-widest uppercase mix-blend-overlay">
                    Ukiyo
                </div>
            </div>

            {/* Các Ảnh Nhỏ (Thumbnails) */}
            {/* Trên desktop (md:) đổi sang flex-col nằm dọc, chiếm 1/5 chiều rộng */}
            {allImages.length > 1 && (
                <div className="w-full md:w-1/5 flex flex-row md:flex-col gap-3 md:gap-4 overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 md:max-h-[80vh]">
                    {allImages.map((img, index) => (
                        <button
                            key={index}
                            onClick={() => setMainImage(img)}
                            className={`flex-shrink-0 w-24 md:w-full aspect-square rounded-sm overflow-hidden transition-all duration-300 border border-stone-200 
                                ${mainImage === img ? 'ring-2 ring-[#8d6e63] opacity-100' : 'opacity-60 hover:opacity-100'}`}
                        >
                            <img src={img} alt={`thumbnail-${index}`} className="w-full h-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}