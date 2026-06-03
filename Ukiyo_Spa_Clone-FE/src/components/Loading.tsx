export default function Loading() {
    return (
        <div className="flex flex-col items-center justify-center py-32 w-full">
            {/* Vòng xoay CSS */}
            <div className="relative w-16 h-16 mb-4">
                {/* Vòng mờ đằng sau */}
                <div className="absolute inset-0 border-4 border-stone-200 rounded-full"></div>
                {/* Vòng màu chạy xoay tròn đằng trước */}
                <div className="absolute inset-0 border-4 border-rose-800 rounded-full border-t-transparent animate-spin"></div>
            </div>

            {/* Chữ hiển thị nhấp nháy nhẹ */}
            <p className="text-stone-600 font-serif text-lg tracking-wide animate-pulse">
                Đang tải dữ liệu...
            </p>
        </div>
    )
}