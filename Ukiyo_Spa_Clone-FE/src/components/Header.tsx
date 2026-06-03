import { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    FiSearch,
    FiUser,
    FiChevronDown,
    FiCalendar,
    FiLogOut,
    FiInfo,
    FiCpu,
    FiX,
    FiArrowRight
} from 'react-icons/fi';

import { useCategories } from "../hooks/useCategories";
import { generateSlug } from '../utils/stringUtils';
import { useAuth } from '../contexts/AuthContext';
import noImageFallback from '../assets/images/no-image.svg';
import type { ServiceOption } from '../types';

export default function Header() {
    const [isVisible, setIsVisible] = useState<boolean>(true);
    const [lastScrollY, setLastScrollY] = useState<number>(0);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    // Các state cho chức năng Search
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);

    const dropdownRef = useRef<HTMLDivElement>(null);

    const location = useLocation();
    const navigate = useNavigate();
    const currentPath = location.pathname;

    const { clientUser, clientLogout } = useAuth();
    const { data: categories } = useCategories();

    // 1. Lấy toàn bộ dịch vụ gộp thành 1 mảng phẳng để tìm kiếm
    const allServices = categories?.flatMap(cat =>
        cat.services?.map(srv => ({ ...srv, categoryName: cat.name })) || []
    ) || [];

    // 2. Lọc kết quả tìm kiếm (không phân biệt hoa thường)
    const searchResults = searchQuery.trim() === ''
        ? []
        : allServices.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));

    // Hàm tính toán và hiển thị khoảng giá (Min - Max)
    const getPriceDisplay = (options?: ServiceOption[] | null) => {
        if (!options || options.length === 0) return <span className="text-stone-400 text-[13px] font-medium italic">Đang cập nhật giá</span>;

        const prices = options.map(opt => opt.price);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);

        const format = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

        if (minPrice === maxPrice) {
            return <span className="font-bold text-stone-900">{format(minPrice)}</span>;
        }

        // Nếu có khoảng giá, format hiển thị: "100.000 - 500.000 ₫"
        return (
            <span className="font-bold text-stone-900">
                {new Intl.NumberFormat('vi-VN').format(minPrice)} - {format(maxPrice)}
            </span>
        );
    };

    // Ẩn/hiện Header khi cuộn chuột
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY && currentScrollY > 50) {
                setIsVisible(false);
                setIsProfileOpen(false);
            } else {
                setIsVisible(true);
            }
            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    // Click ra ngoài để đóng menu Profile
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Focus vào ô input khi mở Search
    useEffect(() => {
        if (isSearchOpen && searchInputRef.current) {
            setTimeout(() => searchInputRef.current?.focus(), 100);
        } else {
            setSearchQuery(''); // Clear search khi đóng
        }
    }, [isSearchOpen]);

    const getLinkClassName = (pathName: string) => {
        const isActive =
            (pathName === '/' && (currentPath === '/' || currentPath === '/trang-chu')) ||
            (currentPath.includes(pathName) && pathName !== '/');

        return `relative py-1 font-medium text-sm tracking-wide transition-colors duration-300 ` +
            `${isActive ? 'text-[#8d6e63]' : 'text-stone-800 hover:text-[#8d6e63]'} ` +
            `after:content-[''] after:absolute after:left-0 after:-bottom-1.5 after:w-full after:h-[2px] after:bg-[#8d6e63] ` +
            `after:transition-transform after:duration-300 after:origin-left ` +
            `${isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100 group-hover/nav:after:scale-x-100'}`;
    };

    const handleLogout = () => {
        clientLogout();
        setIsProfileOpen(false);
        navigate('/');
    };

    return (
        <>
            <header className={`fixed w-full z-40 transition-all duration-300 ${isVisible ? 'top-0' : '-top-24'} bg-white/90 backdrop-blur-md border-b border-stone-100`}>
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

                    {/* 1. LOGO */}
                    <div className="w-1/4 lg:w-1/4">
                        <Link to="/" className="text-2xl font-serif tracking-widest text-[#8d6e63] font-bold">UKIYO</Link>
                    </div>

                    {/* 2. NAVIGATION CENTER */}
                    <div className="hidden lg:flex items-center justify-center space-x-8 w-1/2">
                        <Link to="/" className={getLinkClassName('/')}>
                            Trang chủ
                        </Link>

                        <div className="relative group/nav">
                            <Link to="/dich-vu" className={`flex items-center gap-1 ${getLinkClassName('/dich-vu')}`}>
                                Dịch vụ <FiChevronDown size={14} className="group-hover/nav:rotate-180 transition-transform duration-300" />
                            </Link>

                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-7 w-56 bg-white border border-stone-100 shadow-xl opacity-0 invisible group-hover/nav:opacity-100 group-hover/nav:visible transition-all duration-300 transform translate-y-2 group-hover/nav:translate-y-0 rounded-xl overflow-hidden">
                                <div className="absolute -top-7 left-0 w-full h-7 bg-transparent"></div>
                                <div className="py-2">
                                    <Link
                                        to="/dich-vu"
                                        className="block px-5 py-2.5 text-sm font-bold text-stone-800 hover:text-[#8d6e63] hover:bg-stone-50 transition-colors"
                                    >
                                        Tất cả dịch vụ
                                    </Link>
                                    <div className="h-px bg-stone-100 my-1 mx-4"></div>
                                    {categories?.map((category) => (
                                        <Link
                                            key={category.id}
                                            to={`/dich-vu/${generateSlug(category.name)}`}
                                            className="block px-5 py-2.5 text-sm text-stone-600 hover:text-[#8d6e63] hover:bg-stone-50 transition-colors"
                                        >
                                            {category.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <Link to="/booking" className={getLinkClassName('/booking')}>
                            Đặt hẹn
                        </Link>

                        <Link to="/soi-da" className={`flex items-center gap-1.5 ${getLinkClassName('/soi-da')}`}>
                            <FiCpu size={16} className={currentPath.includes('/soi-da') ? 'text-[#8d6e63]' : 'text-stone-400'} />
                            Soi da AI
                        </Link>

                        <Link to="/lien-he" className={getLinkClassName('/lien-he')}>
                            Liên hệ
                        </Link>
                    </div>

                    {/* 3. CÁC ICON & NÚT CHỨC NĂNG (BÊN PHẢI) */}
                    <div className="w-3/4 lg:w-1/4 flex justify-end items-center space-x-5 text-stone-800">

                        {/* NÚT TÌM KIẾM */}
                        <button
                            onClick={() => setIsSearchOpen(true)}
                            className="hover:text-[#8d6e63] transition-colors p-2"
                        >
                            <FiSearch size={20} />
                        </button>

                        {clientUser ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                                    className="flex items-center gap-3 pl-3 sm:pl-4 border-l border-stone-200 group outline-none"
                                >
                                    <div className="text-right hidden sm:block">
                                        <p className="text-[11px] font-bold text-stone-800 uppercase tracking-tight">
                                            {clientUser.fullName}
                                        </p>
                                    </div>

                                    <div className="relative w-9 h-9 rounded-full overflow-hidden border border-stone-200 group-hover:border-[#8d6e63] transition-colors bg-stone-50">
                                        <img
                                            src={clientUser.image || noImageFallback}
                                            alt="Avatar"
                                            className={`w-full h-full ${clientUser.image ? 'object-cover' : 'object-contain p-1.5 opacity-50'}`}
                                        />
                                    </div>

                                    <FiChevronDown className={`text-stone-400 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} size={14} />
                                </button>

                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-5 w-60 bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-stone-100 overflow-hidden py-2 animate-fade-in">
                                        <div className="px-5 py-4 border-b border-stone-50 mb-1 bg-stone-50/50">
                                            <p className="text-[10px] uppercase font-bold text-[#8d6e63] tracking-wider mb-1">Xin chào,</p>
                                            <p className="text-sm font-bold text-stone-800 truncate">{clientUser.fullName}</p>
                                        </div>

                                        <Link
                                            to="/tai-khoan/thong-tin"
                                            className="flex items-center gap-3 px-5 py-3 text-sm text-stone-600 hover:bg-stone-50 hover:text-[#8d6e63] transition-colors"
                                            onClick={() => setIsProfileOpen(false)}
                                        >
                                            <FiInfo size={16} /> Thông tin cá nhân
                                        </Link>

                                        <Link
                                            to="/tai-khoan/lich-su"
                                            className="flex items-center gap-3 px-5 py-3 text-sm text-stone-600 hover:bg-stone-50 hover:text-[#8d6e63] transition-colors"
                                            onClick={() => setIsProfileOpen(false)}
                                        >
                                            <FiCalendar size={16} /> Lịch sử đặt lịch
                                        </Link>

                                        <div className="h-px bg-stone-100 my-1 mx-4"></div>

                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors"
                                        >
                                            <FiLogOut size={16} /> Đăng xuất
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link to="/login" className="hover:text-[#8d6e63] transition-colors flex items-center gap-2 pl-4 border-l border-stone-200">
                                <FiUser size={20} />
                                <span className="text-xs font-bold uppercase tracking-wider hidden sm:block text-stone-700">Đăng nhập</span>
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {/* MODAL TÌM KIẾM DỊCH VỤ */}
            {isSearchOpen && (
                <div className="fixed inset-0 z-[100] bg-stone-900/60 backdrop-blur-sm animate-fade-in flex items-start justify-center pt-20 px-4" onClick={() => setIsSearchOpen(false)}>
                    <div
                        // Fix cứng chiều cao modal để không bị nhảy layout khi kết quả thay đổi
                        className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[85vh] max-h-[600px] animate-in slide-in-from-top-4"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Thanh Search Box (Cố định ở trên) */}
                        <div className="flex items-center px-6 py-5 border-b border-stone-100 shrink-0">
                            <FiSearch className="text-stone-400 shrink-0" size={24} />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Tìm kiếm dịch vụ (Vd: Massage, Gội đầu...)"
                                className="flex-1 bg-transparent border-none outline-none px-5 text-lg font-medium text-stone-800 placeholder-stone-400"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                            <button
                                onClick={() => setIsSearchOpen(false)}
                                className="p-2 bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-800 rounded-full transition-colors"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* Khu vực nội dung (Tự cuộn) */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 bg-stone-50/50">

                            {searchQuery.trim() === '' ? (
                                // Trạng thái 1: Khi chưa nhập gì -> Hiển thị gợi ý danh mục
                                <div className="h-full flex flex-col">
                                    <div className="mb-6">
                                        <h4 className="text-[11px] font-bold text-stone-400 uppercase tracking-widest mb-4">Gợi ý tìm kiếm</h4>
                                        <div className="flex flex-wrap gap-2.5">
                                            {categories && categories.length > 0 ? categories.map(cat => (
                                                <button
                                                    key={cat.id}
                                                    onClick={() => setSearchQuery(cat.name)}
                                                    className="px-4 py-2 bg-white border border-stone-200 rounded-xl text-sm font-bold text-stone-600 hover:border-[#8d6e63] hover:text-[#8d6e63] hover:shadow-sm transition-all"
                                                >
                                                    {cat.name}
                                                </button>
                                            )) : (
                                                <span className="text-sm text-stone-500 italic">Đang tải danh mục...</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex-1 flex flex-col items-center justify-center opacity-30 mt-10">
                                        <FiSearch size={48} className="mb-4" />
                                        <p className="text-sm font-medium">Hãy nhập tên dịch vụ bạn muốn tìm...</p>
                                    </div>
                                </div>
                            ) : searchResults.length === 0 ? (
                                // Trạng thái 2: Không tìm thấy kết quả
                                <div className="h-full flex flex-col items-center justify-center text-stone-500">
                                    <FiInfo size={40} className="mb-4 opacity-30" />
                                    <p className="text-lg font-medium">Không tìm thấy dịch vụ nào</p>
                                    <p className="text-sm mt-1">Vui lòng thử lại bằng một từ khóa khác.</p>
                                </div>
                            ) : (
                                // Trạng thái 3: Hiện danh sách kết quả
                                <div>
                                    <h4 className="text-[11px] font-bold text-stone-400 uppercase tracking-widest mb-4">
                                        Tìm thấy {searchResults.length} dịch vụ
                                    </h4>
                                    <div className="flex flex-col gap-3">
                                        {searchResults.map(service => (
                                            <Link
                                                key={service.id}
                                                to={`/dich-vu/${generateSlug(service.categoryName || '')}`}
                                                onClick={() => setIsSearchOpen(false)}
                                                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl bg-white border border-stone-100 hover:border-[#8d6e63] hover:shadow-md transition-all group gap-4"
                                            >
                                                <div className="flex gap-4 items-center">
                                                    <img
                                                        src={service.imageUrl || noImageFallback}
                                                        alt={service.name}
                                                        className="w-14 h-14 rounded-xl object-cover border border-stone-100 shrink-0"
                                                    />
                                                    <div className="flex flex-col gap-1.5">
                                                        <h4 className="font-bold text-stone-800 text-base leading-tight group-hover:text-[#8d6e63] transition-colors line-clamp-1">
                                                            {service.name.split('|')[0]}
                                                        </h4>
                                                        <span className="text-[10px] font-bold text-[#8d6e63] bg-[#8d6e63]/10 px-2 py-0.5 rounded w-max uppercase tracking-wider">
                                                            {service.categoryName}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex sm:flex-col w-full sm:w-auto items-center sm:items-end justify-between gap-1.5 pt-3 sm:pt-0 border-t sm:border-none border-stone-50">
                                                    {getPriceDisplay(service.options)}

                                                    <span className="text-[11px] font-bold text-stone-400 group-hover:text-[#8d6e63] flex items-center gap-1 transition-colors">
                                                        Xem chi tiết <FiArrowRight size={14} />
                                                    </span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}