import { useState } from 'react';

import { FaPhoneAlt, FaWhatsapp } from 'react-icons/fa';

export default function FloatingButtons() {
    const [showPhonePopup, setShowPhonePopup] = useState(false)

    const handleShowPopupPhone = () => {
        setShowPhonePopup(!showPhonePopup);
    }

    return (
        <>
            {/* Khung Popup Số điện thoại (Chỉ hiện khi showPhonePopup là true) */}
            {/* fixed bottom-28 left-8: Đặt vị trí cố định ngay phía trên nút Gọi điện */}
            <div
                className={`fixed bottom-28 left-8 z-50 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-6 flex flex-col items-center justify-center transition-all duration-300 origin-bottom-left
                    ${showPhonePopup ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`
                }
            >
                <p className="text-stone-800 text-lg mb-4">Call us now on:</p>

                {/* Thẻ <a> chứa số điện thoại để khi khách bấm vào số này trên điện thoại sẽ tự động gọi */}
                <a
                    href="tel:02866568686"
                    className="bg-stone-200/80 hover:bg-stone-300 text-black py-2 px-6 rounded-full transition-colors duration-300"
                >
                    <span className="font-bold text-xl tracking-wide underline decoration-2 underline-offset-4">
                        028 6656 8686
                    </span>
                </a>
            </div>

            {/* Nút Gọi Điện - Góc dưới cùng bên trái */}
            {/* fixed: Ghim cố định, bottom-8 left-8: Cách góc dưới trái 32px */}
            {/* hover:scale-110: Hiệu ứng phóng to nhẹ khi di chuột vào */}
            <button
                onClick={handleShowPopupPhone}
                className="fixed bottom-8 left-8 z-50 flex items-center justify-center w-14 h-14 bg-black text-white rounded-full shadow-lg hover:scale-110 transition-transform duration-300 cursor-pointer"
            >
                <FaPhoneAlt size={22} />
            </button>

            {/* Nút WhatsApp - Góc dưới cùng bên phải */}
            {/* bottom-8 right-8: Cách góc dưới phải 32px */}
            <a
                href="https://wa.me/84123456789" // Đổi thành link WhatsApp hoặc Zalo của bạn
                target="_blank"
                rel="noreferrer"
                className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-14 h-14 bg-green-500 text-white rounded-full shadow-lg hover:scale-110 transition-transform duration-300"
            >
                <FaWhatsapp size={28} />
            </a>
        </>
    )
}