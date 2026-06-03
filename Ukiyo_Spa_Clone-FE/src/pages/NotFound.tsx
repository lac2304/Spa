// src/pages/NotFound.jsx
import { Link } from 'react-router-dom'

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center text-center py-16">
            {/* Số 404 siêu to, màu hồng nhạt */}
            <h1 className="text-8xl font-bold text-rose-200 mb-4">404</h1>

            {/* Tiêu đề lỗi */}
            <h2 className="text-2xl font-semibold text-stone-700 mb-4">
                Ôi không! Bạn bị lạc đường rồi.
            </h2>

            {/* Lời giải thích */}
            <p className="text-stone-500 mb-8 max-w-md">
                Trang bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ. Hãy quay lại trang chủ để tiếp tục tận hưởng không gian thư giãn tại UkyoSpa nhé.
            </p>

            {/* Nút bấm quay về Trang chủ */}
            <Link
                to="/"
                className="bg-rose-500 hover:bg-rose-600 text-white font-medium py-3 px-8 rounded-full transition-colors duration-300 shadow-md"
            >
                Trở về Trang chủ
            </Link>
        </div>
    )
}