export default function DetailServiceSkeleton() {
    return (
        <div className="w-full bg-[#f4f5f0] min-h-screen pt-4 pb-32">
            <div className="max-w-5xl mx-auto px-6">

                {/* 1. Nút "Trở về" giả */}
                <div className="h-5 w-32 bg-stone-200/70 rounded mb-6 animate-pulse"></div>

                <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-start">

                    {/* --- CỘT TRÁI: Khung Ảnh giả --- */}
                    <div className="w-full md:w-1/2 flex flex-col md:flex-row-reverse gap-4 animate-pulse">
                        {/* Ảnh lớn */}
                        <div className="w-full md:w-4/5 aspect-square bg-stone-200/70 rounded-sm"></div>

                        {/* 3 Ảnh nhỏ (Thumbnails dọc) */}
                        <div className="w-full md:w-1/5 flex flex-row md:flex-col gap-3 md:gap-4">
                            <div className="w-24 md:w-full aspect-square bg-stone-200/50 rounded-sm"></div>
                            <div className="w-24 md:w-full aspect-square bg-stone-200/50 rounded-sm"></div>
                            <div className="w-24 md:w-full aspect-square bg-stone-200/50 rounded-sm"></div>
                        </div>
                    </div>

                    {/* --- CỘT PHẢI: Khung Thông tin giả --- */}
                    <div className="w-full md:w-1/2 flex flex-col min-h-[500px] animate-pulse">
                        {/* Tiêu đề */}
                        <div className="h-10 md:h-12 bg-stone-200/70 rounded-sm w-3/4 mb-4"></div>

                        {/* Giá tiền */}
                        <div className="h-6 bg-stone-200/60 rounded-sm w-1/3 mb-8"></div>

                        {/* Các nút Option (3 cục viên thuốc) */}
                        <div className="mb-8 flex gap-3">
                            <div className="h-10 w-24 bg-stone-200/60 rounded-full"></div>
                            <div className="h-10 w-24 bg-stone-200/60 rounded-full"></div>
                            <div className="h-10 w-24 bg-stone-200/60 rounded-full"></div>
                        </div>

                        <div className="w-12 h-[1px] bg-stone-300 mb-6"></div>

                        {/* Đoạn mô tả (4 dòng) */}
                        <div className="flex flex-col gap-2 mb-8">
                            <div className="h-4 bg-stone-200/50 rounded-sm w-full"></div>
                            <div className="h-4 bg-stone-200/50 rounded-sm w-full"></div>
                            <div className="h-4 bg-stone-200/50 rounded-sm w-11/12"></div>
                            <div className="h-4 bg-stone-200/50 rounded-sm w-4/5"></div>
                        </div>

                        {/* Nút Đặt hẹn (Nằm dưới cùng) */}
                        <div className="h-14 bg-stone-200/80 rounded-sm w-full md:w-40 mt-auto"></div>
                    </div>

                </div>
            </div>
        </div>
    );
}