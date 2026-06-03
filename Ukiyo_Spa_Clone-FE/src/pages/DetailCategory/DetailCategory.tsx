import { useParams, Link } from 'react-router-dom';
import { useState, useMemo } from 'react';

import { useCategories } from '../../hooks/useCategories';
import { generateSlug } from '../../utils/stringUtils';

import CategoryHeader from './components/CategoryHeader';
import FilterBar from './components/FilterBar';
import ServiceCard from './components/ServiceCard';
import DetailCategorySkeleton from '../../components/Skeletons/DetailCategorySkeleton';

import type { Category, Service } from '../../types';

export default function DetailCategory() {
    const { categorySlug } = useParams<{ categorySlug: string }>();
    const { data: categories, isLoading, isError } = useCategories();
    const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>('default');

    const matchedCategory = useMemo(() => {
        return categories?.find((cat: Category) => generateSlug(cat.name) === categorySlug);
    }, [categories, categorySlug]);

    const rawServices: Service[] = matchedCategory?.services || [];

    const getMinPrice = (service: Service) => {
        if (!service.options || service.options.length === 0) return 0;
        return Math.min(...service.options.map(o => o.price));
    };

    const displayedServices = useMemo(() => {
        let result = [...rawServices];
        if (sortOrder === 'asc') {
            result.sort((a, b) => getMinPrice(a) - getMinPrice(b));
        } else if (sortOrder === 'desc') {
            result.sort((a, b) => getMinPrice(b) - getMinPrice(a));
        }
        return result;
    }, [rawServices, sortOrder]);

    if (isLoading) return <DetailCategorySkeleton />;

    if (isError || !matchedCategory) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
                <h2 className="text-2xl font-serif text-stone-800 mb-4">Không tìm thấy dữ liệu</h2>
                <Link to="/dich-vu" className="underline hover:text-[#8d6e63]">Quay lại</Link>
            </div>
        );
    }

    return (
        <div className="w-full bg-[#fcfaf8] min-h-screen pb-20">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <CategoryHeader name={matchedCategory.name} description={matchedCategory.description} />

                <FilterBar
                    totalItems={displayedServices.length}
                    sortOrder={sortOrder}
                    setSortOrder={setSortOrder}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-10">
                    {displayedServices.map((service) => (
                        <ServiceCard key={service.id} service={service} categorySlug={categorySlug!} />
                    ))}

                    {displayedServices.length === 0 && (
                        <div className="col-span-full text-center py-20 text-stone-500">
                            Danh mục này hiện chưa có dịch vụ nào.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}