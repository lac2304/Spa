import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
    // Lấy đường dẫn hiện tại
    const { pathname } = useLocation();

    useEffect(() => {
        // Cuộn mượt mà lên vị trí cao nhất và sát lề trái nhất
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'smooth' // Tạo hiệu ứng trượt 
        });
    }, [pathname]); // Hook này sẽ chạy lại mỗi khi pathname thay đổi

    return null; // Component này chỉ chạy logic ngầm, không vẽ ra bất kỳ giao diện nào
}