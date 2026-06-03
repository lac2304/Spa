import CardSkeleton from './CardSkeleton';

export default function DetailCategorySkeleton() {
    return (
        <div className="w-full bg-[#f4f5f0] min-h-screen pt-4 md:pt-4 pb-32">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header Skeleton */}
                <div className="mb-6 animate-pulse">
                    <div className="h-10 bg-stone-200/70 rounded-sm w-1/3 mb-4"></div>
                    <div className="h-4 bg-stone-200/50 rounded-sm w-2/3"></div>
                </div>

                {/* FilterBar Skeleton */}
                <div className="h-8 border-b border-stone-200 pb-3 mb-6 animate-pulse flex justify-between">
                    <div className="h-4 bg-stone-200/60 rounded w-1/4"></div>
                    <div className="h-4 bg-stone-200/60 rounded w-1/6 hidden md:block"></div>
                </div>

                {/* Grid Skeleton */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
                    {[...Array(8)].map((_, index) => (
                        <CardSkeleton key={index} />
                    ))}
                </div>
            </div>
        </div>
    );
}