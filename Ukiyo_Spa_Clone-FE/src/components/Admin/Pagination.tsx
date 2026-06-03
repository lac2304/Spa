import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

type PaginationProps = {
    page: number;
    totalPages: number;
    totalElements: number;
    isLast: boolean;
    itemName: string; // VD: "nhân viên", "khách hàng", "dịch vụ"
    onPageChange: (newPage: number | ((prev: number) => number)) => void;
};

export default function Pagination({ page, totalPages, totalElements, isLast, itemName, onPageChange }: PaginationProps) {
    // Nếu không có dữ liệu thì ẩn thanh phân trang đi cho gọn
    if (totalElements === 0) return null;

    return (
        <div className="px-6 py-3 border-t border-stone-200 bg-stone-50 flex items-center justify-between text-sm shrink-0">
            <div>Tổng số: <b>{totalElements}</b> {itemName}</div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => onPageChange(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="p-1 border border-stone-200 rounded bg-white hover:bg-stone-100 disabled:opacity-50 transition-colors"
                >
                    <FiChevronLeft />
                </button>

                <div className="flex items-center gap-1">
                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => onPageChange(i)}
                            className={`w-7 h-7 text-xs rounded transition-colors ${page === i
                                    ? 'bg-[#8d6e63] text-white font-bold shadow-sm'
                                    : 'hover:bg-stone-200 text-stone-600'
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => onPageChange(p => (isLast ? p : p + 1))}
                    disabled={isLast}
                    className="p-1 border border-stone-200 rounded bg-white hover:bg-stone-100 disabled:opacity-50 transition-colors"
                >
                    <FiChevronRight />
                </button>
            </div>
        </div>
    );
}