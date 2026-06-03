import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiDollarSign, FiCalendar, FiUsers, FiActivity, FiCheckCircle, FiBarChart2 } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboardStatsApi } from '../../../services/adminApi'; // Đảm bảo đường dẫn này đúng

export default function Dashboard() {
    // Quản lý khoảng thời gian (Mặc định 30 ngày)
    const [days, setDays] = useState<number>(30);

    const { startDate, endDate } = useMemo(() => {
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - days);

        // Format YYYY-MM-DD để gửi lên Backend
        return {
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0]
        };
    }, [days]);

    // Fetch data từ API
    const { data: stats, isLoading, isError } = useQuery({
        queryKey: ['adminDashboard', startDate, endDate],
        queryFn: () => getDashboardStatsApi(startDate, endDate)
    });

    const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    // Tính toán tỷ lệ hoàn thành
    const completedBookings = stats?.bookingsByStatus?.COMPLETED || 0;
    const successRate = stats?.totalBookings ? Math.round((completedBookings / stats.totalBookings) * 100) : 0;

    // Tìm số lượt book cao nhất để làm mốc 100% cho thanh Progress
    const maxTopService = stats?.topServices?.length > 0
        ? Math.max(...stats.topServices.map((s: any) => s.bookingCount))
        : 1;

    // Format lại dữ liệu biểu đồ cho đẹp
    const chartData = stats?.chartData?.map((item: any) => ({
        ...item,
        dateFormatted: new Date(item.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
    })) || [];

    if (isLoading) {
        return <div className="p-10 flex justify-center"><div className="animate-spin h-8 w-8 border-4 border-[#8d6e63] border-t-transparent rounded-full"></div></div>;
    }

    if (isError) {
        return <div className="p-10 text-rose-500 font-bold text-center">Lỗi tải dữ liệu thống kê!</div>;
    }

    return (
        <div className="flex flex-col gap-6 animate-fade-in">
            {/* HEADER & FILTER */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
                <div>
                    <h1 className="text-2xl font-serif font-bold text-stone-800 tracking-wide">Tổng quan hệ thống</h1>
                    <p className="text-sm text-stone-500 mt-1">Dữ liệu hoạt động từ {new Date(startDate).toLocaleDateString('vi-VN')} đến {new Date(endDate).toLocaleDateString('vi-VN')}</p>
                </div>
                <div className="flex bg-white rounded-lg p-1 border border-stone-200 shadow-sm w-max">
                    {[7, 30, 90].map(d => (
                        <button
                            key={d}
                            onClick={() => setDays(d)}
                            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${days === d ? 'bg-[#8d6e63] text-white shadow-md' : 'text-stone-500 hover:bg-stone-100'}`}
                        >
                            {d} ngày
                        </button>
                    ))}
                </div>
            </div>

            {/* === 4 THẺ THỐNG KÊ (METRIC CARDS) === */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-green-50 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
                    <div className="flex justify-between items-start relative z-10 mb-4">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center shadow-sm">
                            <FiDollarSign size={24} />
                        </div>
                    </div>
                    <h3 className="text-stone-500 text-sm font-medium relative z-10">Tổng doanh thu</h3>
                    <p className="text-2xl font-bold text-stone-800 relative z-10 mt-1">{formatPrice(stats?.totalRevenue || 0)}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-blue-50 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
                    <div className="flex justify-between items-start relative z-10 mb-4">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                            <FiCalendar size={24} />
                        </div>
                    </div>
                    <h3 className="text-stone-500 text-sm font-medium relative z-10">Lượt đặt lịch</h3>
                    <p className="text-2xl font-bold text-stone-800 relative z-10 mt-1">{stats?.totalBookings || 0}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-[#8d6e63]/10 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
                    <div className="flex justify-between items-start relative z-10 mb-4">
                        <div className="w-12 h-12 bg-[#8d6e63]/20 text-[#8d6e63] rounded-xl flex items-center justify-center shadow-sm">
                            <FiUsers size={24} />
                        </div>
                    </div>
                    <h3 className="text-stone-500 text-sm font-medium relative z-10">Tổng khách hàng</h3>
                    <p className="text-2xl font-bold text-stone-800 relative z-10 mt-1">{stats?.totalCustomers || 0}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-amber-50 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
                    <div className="flex justify-between items-start relative z-10 mb-4">
                        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center shadow-sm">
                            <FiActivity size={24} />
                        </div>
                    </div>
                    <h3 className="text-stone-500 text-sm font-medium relative z-10">Tỷ lệ hoàn thành đơn</h3>
                    <p className="text-2xl font-bold text-stone-800 relative z-10 mt-1">{successRate}%</p>
                </div>
            </div>

            {/* === KHU VỰC CHI TIẾT === */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* BIỂU ĐỒ DOANH THU */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-stone-200/60 overflow-hidden flex flex-col p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
                            <FiBarChart2 className="text-[#8d6e63]" /> Biểu đồ doanh thu
                        </h2>
                    </div>
                    <div className="flex-1 w-full h-[300px]">
                        {chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8d6e63" stopOpacity={0.4} />
                                            <stop offset="95%" stopColor="#8d6e63" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <XAxis dataKey="dateFormatted" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#78716c' }} dy={10} />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#78716c' }}
                                        tickFormatter={(value) => `${(value / 1000000)}M`}
                                    />
                                    <Tooltip
                                        formatter={(value: any) => [formatPrice(Number(value)), 'Doanh thu']}
                                        labelStyle={{ color: '#444' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#8d6e63" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-stone-400 italic">Không có dữ liệu trong khoảng thời gian này</div>
                        )}
                    </div>
                </div>

                {/* TOP DỊCH VỤ */}
                <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6 flex flex-col">
                    <h2 className="text-lg font-bold text-stone-800 mb-6 flex items-center gap-2">
                        <FiCheckCircle className="text-[#8d6e63]" /> Top Dịch vụ nổi bật
                    </h2>
                    <div className="space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-2">
                        {stats?.topServices?.length > 0 ? (
                            stats.topServices.map((item: any, idx: number) => {
                                const percent = (item.bookingCount / maxTopService) * 100;
                                return (
                                    <div key={idx}>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="font-bold text-stone-700 truncate pr-2" title={item.serviceName}>{item.serviceName}</span>
                                            <span className="text-[#8d6e63] font-bold whitespace-nowrap">{item.bookingCount} lượt</span>
                                        </div>
                                        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-[#8d6e63] to-[#bcaaa4] rounded-full transition-all duration-1000" style={{ width: `${percent}%` }}></div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center text-stone-400 italic py-10">Chưa có dịch vụ nào được đặt</div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}