import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

import { useCategories } from '../../hooks/useCategories';
import { generateSlug } from '../../utils/stringUtils';

import { DetailServiceSkeleton } from '../../components/Skeletons';
import ImageGallery from './components/ImageGallery';
import ServiceInfo from './components/ServiceInfo';

import type { Category, Service } from '../../types';

export default function DetailService() {
    const { categorySlug, serviceSlug } = useParams<{ categorySlug: string, serviceSlug: string }>();

    // 1. Vẫn dùng chung 1 API (sẽ được cache tự động bởi React Query)
    const { data: categories, isLoading, isError } = useCategories();

    if (isLoading) return <DetailServiceSkeleton />;

    // 2. Tìm Category
    const matchedCategory = categories?.find((cat: Category) => generateSlug(cat.name) === categorySlug);

    // 3. Tìm thẳng Service từ trong Category (Dữ liệu đã đầy đủ option, gallery)
    const service = matchedCategory?.services?.find((s: Service) => generateSlug(s.name) === serviceSlug);

    if (isError || !service) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 bg-[#f4f5f0]">
                <h2 className="text-3xl font-serif text-stone-800 mb-4">Không tìm thấy dịch vụ</h2>
                <Link to={`/dich-vu/${categorySlug}`} className="text-stone-500 underline hover:text-stone-800">
                    Quay lại danh mục
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full bg-[#f4f5f0] min-h-screen pt-4 pb-32">
            <div className="max-w-5xl mx-auto px-6">
                <Link to={`/dich-vu/${categorySlug}`} className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors mb-6 text-sm tracking-wide">
                    <FiArrowLeft /> Trở về danh sách
                </Link>

                <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-start">
                    <ImageGallery
                        serviceName={service.name}
                        imageUrl={service.imageUrl}
                        gallery={service.gallery}
                    />
                    <ServiceInfo service={service} />
                </div>
            </div>
        </div>
    );
}