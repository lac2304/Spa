export default function CardSkeleton() {
    return (
        <div className="flex flex-col animate-pulse cursor-wait">
            {/* Khung ảnh giả (Tỷ lệ 4:5 y hệt thẻ thật) */}
            <div className="w-full aspect-[4/5] bg-stone-200/70 rounded-sm mb-3"></div>

            {/* Khung nội dung giả */}
            <div className="flex flex-col gap-2 px-0.5 mt-1">
                {/* Tiêu đề giả (Độ rộng 3/4) */}
                <div className="h-4 bg-stone-200/70 rounded-sm w-3/4"></div>

                {/* Mô tả giả (2 dòng giống line-clamp-2) */}
                <div className="flex flex-col gap-1.5 mt-1">
                    <div className="h-3 bg-stone-200/50 rounded-sm w-full"></div>
                    <div className="h-3 bg-stone-200/50 rounded-sm w-5/6"></div>
                </div>
            </div>
        </div>
    );
}