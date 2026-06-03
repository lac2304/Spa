import { Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiMail, FiClock, FiFacebook, FiInstagram, FiTwitter } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-[#1c1917] text-stone-300 pt-20 pb-8 border-t border-stone-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Lưới 4 Cột */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">

          {/* THƯƠNG HIỆU */}
          <div className="flex flex-col gap-6">
            <Link to="/" className="text-3xl font-serif text-white tracking-widest uppercase">
              Ukiyo
            </Link>
            <p className="text-sm text-stone-400 leading-relaxed text-justify pr-4">
              Không gian tĩnh lặng giữa lòng phố thị. Ukiyo Spa mang đến trải nghiệm chăm sóc sắc đẹp và phục hồi năng lượng hoàn hảo, giúp bạn tìm lại sự cân bằng trong cuộc sống.
            </p>
            <div className="flex items-center gap-4 mt-2">
              <a href="#" className="w-10 h-10 rounded-full border border-stone-800 flex items-center justify-center hover:bg-[#8d6e63] hover:border-[#8d6e63] hover:text-white transition-all duration-300">
                <FiFacebook size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-stone-800 flex items-center justify-center hover:bg-[#8d6e63] hover:border-[#8d6e63] hover:text-white transition-all duration-300">
                <FiInstagram size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-stone-800 flex items-center justify-center hover:bg-[#8d6e63] hover:border-[#8d6e63] hover:text-white transition-all duration-300">
                <FiTwitter size={18} />
              </a>
            </div>
          </div>

          {/* LIÊN KẾT NHANH */}
          <div>
            <h3 className="text-white font-serif text-lg tracking-wide mb-6">Khám phá</h3>
            <ul className="flex flex-col gap-4 text-sm text-stone-400">
              <li><Link to="/dich-vu" className="hover:text-[#8d6e63] transition-colors flex items-center gap-2"><span className="w-1 h-1 bg-stone-600 rounded-full"></span> Dịch vụ Spa</Link></li>
              <li><Link to="/booking" className="hover:text-[#8d6e63] transition-colors flex items-center gap-2"><span className="w-1 h-1 bg-stone-600 rounded-full"></span> Đặt lịch hẹn</Link></li>
              <li><Link to="/soi-da" className="hover:text-[#8d6e63] transition-colors flex items-center gap-2"><span className="w-1 h-1 bg-stone-600 rounded-full"></span> Phân tích da AI</Link></li>
              <li><Link to="/lien-he" className="hover:text-[#8d6e63] transition-colors flex items-center gap-2"><span className="w-1 h-1 bg-stone-600 rounded-full"></span> Liên hệ với chúng tôi</Link></li>
            </ul>
          </div>

          {/* THÔNG TIN LIÊN HỆ */}
          <div>
            <h3 className="text-white font-serif text-lg tracking-wide mb-6">Liên hệ</h3>
            <ul className="flex flex-col gap-5 text-sm text-stone-400">
              <li className="flex items-start gap-3">
                <FiMapPin className="mt-1 shrink-0 text-[#8d6e63]" size={16} />
                <span className="leading-relaxed">165 Đinh Tiên Hoàng, Phường Tân Định, Quận 1, TP. Hồ Chí Minh</span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="shrink-0 text-[#8d6e63]" size={16} />
                <span>090 123 4567</span>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="shrink-0 text-[#8d6e63]" size={16} />
                <span>booking@ukiyospa.com</span>
              </li>
            </ul>
          </div>

          {/*  GIỜ MỞ CỬA */}
          <div>
            <h3 className="text-white font-serif text-lg tracking-wide mb-6">Giờ hoạt động</h3>
            <ul className="flex flex-col gap-4 text-sm text-stone-400">
              <li className="flex items-center justify-between border-b border-stone-800 pb-3">
                <span>Thứ 2 - Thứ 6:</span>
                <span className="text-white font-medium">07:00 - 19:00</span>
              </li>
              <li className="flex items-center justify-between pt-1">
                <span className="flex items-center gap-2"><FiClock className="text-[#8d6e63]" /> Ngày Lễ, Tết:</span>
                <span className="text-stone-500 italic">Đóng cửa</span>
              </li>
            </ul>
          </div>

        </div>

        {/* BOTTOM COPYRIGHT */}
        <div className="pt-8 border-t border-stone-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500 font-medium tracking-wide">
          <p>&copy; {new Date().getFullYear()} Ukiyo Spa. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-stone-300 transition-colors">Điều khoản dịch vụ</a>
            <a href="#" className="hover:text-stone-300 transition-colors">Chính sách bảo mật</a>
          </div>
        </div>

      </div>
    </footer>
  );
}