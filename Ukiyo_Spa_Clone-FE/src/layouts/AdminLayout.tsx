import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
    FiHome, FiUsers, FiBox, FiLogOut, FiChevronDown,
    FiSettings, FiCalendar, FiGift, FiMenu, FiDollarSign,
    FiShield, FiUser, FiLayers,
    FiImage, FiStar // Thêm FiStar vào đây
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

export default function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { adminUser, adminLogout } = useAuth();

    // Quản lý trạng thái đóng/mở của các nhóm menu
    const [openGroups, setOpenGroups] = useState({
        booking: false,
        service: false,
        system: false,
        human: false
    });

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleGroup = (group: keyof typeof openGroups) => {
        setOpenGroups(prev => ({ ...prev, [group]: !prev[group] }));
    };

    const hasAuthority = (authority: string) => adminUser?.authorities?.includes(authority);

    const handleLogout = () => {
        adminLogout();
        navigate('/admin/login');
    };

    const isActive = (path: string) => location.pathname === path;

    const MenuItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
        <Link
            to={to}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200
                ${isActive(to)
                    ? 'bg-[#8d6e63] text-white shadow-md shadow-[#8d6e63]/30 font-medium tracking-wide'
                    : 'text-stone-400 hover:bg-[#3a4237] hover:text-stone-200'
                }`}
            onClick={() => setIsSidebarOpen(false)}
        >
            <Icon size={17} className={isActive(to) ? 'text-white' : 'text-stone-400'} />
            <span className="text-sm">{label}</span>
        </Link>
    );

    const GroupHeader = ({ label, groupKey, isOpen }: { label: string, groupKey: keyof typeof openGroups, isOpen: boolean }) => (
        <button
            onClick={() => toggleGroup(groupKey)}
            className="w-full flex items-center justify-between text-[10px] font-bold text-stone-500 uppercase tracking-[0.15em] mt-5 mb-2 px-2 hover:text-stone-300 transition-colors"
        >
            <span>{label}</span>
            <FiChevronDown className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
    );

    return (
        <div className="min-h-screen bg-stone-100 flex font-sans overflow-hidden text-left">

            {/* OVERLAY MOBILE */}
            {isSidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
            )}

            {/* SIDEBAR */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-[#2c3329] text-stone-300 flex flex-col shadow-2xl
                transition-transform duration-300 ease-in-out
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            `}>
                <div className="h-16 flex items-center justify-center border-b border-white/10 shrink-0">
                    <h1 className="text-2xl font-serif text-white tracking-widest font-bold flex items-center gap-2">
                        UKIYO <span className="text-[#8d6e63]">SPA</span>
                    </h1>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 flex flex-col gap-1">

                    {/* TỔNG QUAN */}
                    <MenuItem to="/admin" icon={FiHome} label="Tổng quan" />

                    {/* NHÓM ĐẶT LỊCH */}
                    {(hasAuthority('BOOKING_READ') || hasAuthority('PROMOTION_READ')) && (
                        <>
                            <GroupHeader label="Đặt lịch" groupKey="booking" isOpen={openGroups.booking} />
                            <div className={`flex flex-col gap-1 overflow-hidden transition-all duration-300 ${openGroups.booking ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                {hasAuthority('BOOKING_READ') && <MenuItem to="/admin/bookings" icon={FiCalendar} label="Lịch đặt hẹn" />}
                                {hasAuthority('BOOKING_READ') && <MenuItem to="/admin/payments" icon={FiDollarSign} label="Thanh toán" />}
                                {hasAuthority('PROMOTION_READ') && <MenuItem to="/admin/promotions" icon={FiGift} label="Khuyến mãi" />}
                            </div>
                        </>
                    )}

                    {/* NHÓM DỊCH VỤ */}
                    {(hasAuthority('SERVICE_READ')) && (
                        <>
                            <GroupHeader label="Dịch vụ" groupKey="service" isOpen={openGroups.service} />
                            <div className={`flex flex-col gap-1 overflow-hidden transition-all duration-300 ${openGroups.service ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                {hasAuthority('SERVICE_READ') && <MenuItem to="/admin/services" icon={FiBox} label="Dịch vụ Spa" />}
                                {hasAuthority('SERVICE_READ') && <MenuItem to="/admin/galleries" icon={FiImage} label="Gallery Dịch vụ" />}
                                {hasAuthority('SERVICE_READ') && <MenuItem to="/admin/categories" icon={FiLayers} label="Danh mục" />}
                            </div>
                        </>
                    )}

                    {/* NHÓM HỆ THỐNG */}
                    {(hasAuthority('EMPLOYEE_READ')) && (
                        <>
                            <GroupHeader label="Hệ thống" groupKey="system" isOpen={openGroups.system} />
                            <div className={`flex flex-col gap-1 overflow-hidden transition-all duration-300 ${openGroups.system ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                {hasAuthority('EMPLOYEE_READ') && <MenuItem to="/admin/roles" icon={FiShield} label="Phân quyền" />}
                                {hasAuthority('EMPLOYEE_READ') && <MenuItem to="/admin/accounts" icon={FiSettings} label="Tài khoản nội bộ" />}
                            </div>
                        </>
                    )}


                    {/* NHÓM NHÂN SỰ VÀ KHÁCH HÀNG */}
                    {(hasAuthority('STAFF_READ') || hasAuthority('CUSTOMER_READ')) && (
                        <>
                            <GroupHeader label="Nhân sự & Khách hàng" groupKey="human" isOpen={openGroups.human} />
                            <div className={`flex flex-col gap-1 overflow-hidden transition-all duration-300 ${openGroups.human ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                {hasAuthority('STAFF_READ') && <MenuItem to="/admin/staffs" icon={FiUser} label="Kỹ thuật viên" />}
                                {hasAuthority('STAFF_READ') && <MenuItem to="/admin/specialties" icon={FiStar} label="Chuyên môn KTV" />}
                                {hasAuthority('CUSTOMER_READ') && <MenuItem to="/admin/customers" icon={FiUsers} label="Khách hàng" />}
                            </div>
                        </>
                    )}
                </div>

                <div className="p-4 border-t border-white/10 shrink-0 bg-[#242a22]">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors font-medium text-sm border border-transparent hover:border-rose-500/20"
                    >
                        <FiLogOut size={16} /> Đăng xuất
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-1 md:ml-64 flex flex-col min-h-screen relative overflow-y-auto">
                <header className="h-16 bg-white border-b border-stone-200 flex items-center justify-between px-5 md:px-8 sticky top-0 z-30 shadow-[0_4px_20px_-15px_rgba(0,0,0,0.05)] shrink-0">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 rounded-lg text-stone-500 hover:bg-stone-100 md:hidden transition-colors">
                            <FiMenu size={24} />
                        </button>
                        <div className="hidden sm:flex flex-col">
                            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Ukiyo Spa Management</span>
                            <h2 className="text-base font-serif text-stone-800 flex items-center gap-2">
                                Xin chào, <span className="font-bold text-[#8d6e63]">{adminUser?.fullName || 'Administrator'}</span>
                            </h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 pl-4 border-l border-stone-200">
                        <div className="flex flex-col items-end hidden md:flex">
                            <span className="text-sm font-bold text-stone-700 leading-tight">{adminUser?.username || 'admin'}</span>
                            <span className="text-[9px] uppercase font-bold tracking-widest text-[#8d6e63] bg-[#8d6e63]/10 px-2 py-0.5 rounded mt-0.5">
                                {adminUser?.authorities?.find(auth => auth.startsWith('ROLE_'))?.replace('ROLE_', '') || 'STAFF'}
                            </span>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#8d6e63] to-[#a6887e] text-white flex items-center justify-center font-bold shadow-md shadow-[#8d6e63]/30">
                            {adminUser?.fullName?.charAt(0).toUpperCase() || 'A'}
                        </div>
                    </div>
                </header>

                <div className="flex-1 p-4 md:p-5 md:pt-6 bg-stone-100/50">
                    <div className="max-w-[1400px] mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
}