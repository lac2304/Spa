import { useState, useRef, useEffect } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

type FilterBarProps = {
    totalItems: number;
    sortOrder: 'default' | 'asc' | 'desc';
    setSortOrder: (val: 'default' | 'asc' | 'desc') => void;
};

export default function FilterBar({ totalItems, sortOrder, setSortOrder }: FilterBarProps) {
    const [isSortOpen, setIsSortOpen] = useState(false);
    const sortRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sortRef.current && !sortRef.current.contains(event.target as Node)) setIsSortOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getSortLabel = () => {
        if (sortOrder === 'asc') return 'Giá: Thấp đến cao';
        if (sortOrder === 'desc') return 'Giá: Cao đến thấp';
        return 'Nổi bật';
    };

    return (
        <div className="flex items-center justify-between py-3 mb-8 text-sm text-stone-600 font-medium bg-white px-6 rounded-2xl shadow-sm border border-stone-100">

            <span className="text-stone-400 text-[11px] font-bold uppercase tracking-widest">
                {totalItems} DỊCH VỤ
            </span>

            <div className="relative" ref={sortRef}>
                <button
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className="flex items-center gap-2 text-stone-700 hover:text-[#8d6e63] transition-colors"
                >
                    Sắp xếp: <span className="font-bold text-[#8d6e63]">{getSortLabel()}</span>
                    <FiChevronDown className={`transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
                </button>

                {isSortOpen && (
                    <div className="absolute top-full mt-4 right-0 w-56 bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-stone-100 py-2 z-20 animate-fade-in overflow-hidden">
                        <button onClick={() => { setSortOrder('default'); setIsSortOpen(false) }} className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-colors ${sortOrder === 'default' ? 'text-[#8d6e63] bg-stone-50 font-bold' : 'text-stone-600 hover:bg-stone-50'}`}>
                            Nổi bật (Mặc định) {sortOrder === 'default' && <FiCheck />}
                        </button>
                        <button onClick={() => { setSortOrder('asc'); setIsSortOpen(false) }} className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-colors ${sortOrder === 'asc' ? 'text-[#8d6e63] bg-stone-50 font-bold' : 'text-stone-600 hover:bg-stone-50'}`}>
                            Giá: Thấp đến cao {sortOrder === 'asc' && <FiCheck />}
                        </button>
                        <button onClick={() => { setSortOrder('desc'); setIsSortOpen(false) }} className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-colors ${sortOrder === 'desc' ? 'text-[#8d6e63] bg-stone-50 font-bold' : 'text-stone-600 hover:bg-stone-50'}`}>
                            Giá: Cao đến thấp {sortOrder === 'desc' && <FiCheck />}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}