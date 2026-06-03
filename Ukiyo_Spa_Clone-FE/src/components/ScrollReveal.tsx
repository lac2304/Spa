import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

// KHAI BÁO KHUÔN MẪU 
type ScrollRevealProps = {
    children: ReactNode; // ReactNode là kiểu dữ liệu chuẩn dành cho mọi thứ nằm giữa 2 thẻ đóng mở
    direction?: "up" | "down" | "left" | "right" | "none"; // Chỉ cho phép nhập 5 hướng này
    delay?: number; // Thời gian trễ phải là số
};

export default function ScrollReveal({ children, direction = "up", delay = 0 }: ScrollRevealProps) {
    const [isVisible, setIsVisible] = useState<boolean>(false);

    // KHAI BÁO KIỂU CHO REF: Nói cho TS biết ref này dùng để trỏ vào một thẻ <div>
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Tạo một bộ quan sát Observer
        const observer = new IntersectionObserver(
            ([entry]) => {
                // Nếu phần tử xuất hiện trong khung nhìn viewport
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    // Ngừng quan sát sau khi đã hiện ra chỉ chạy hiệu ứng 1 lần
                    if (ref.current) {
                        observer.unobserve(ref.current);
                    }
                }
            },
            {
                threshold: 0.1, // Kích hoạt khi phần tử lộ diện 10%
            }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        // Dọn dẹp khi component bị hủy
        return () => {
            if (ref.current) observer.unobserve(ref.current);
        };
    }, []);

    // Xác định hướng trượt ban đầu trước khi hiện ra
    // Record<string, string> giúp TS hiểu object này có key là chuỗi, value là chuỗi
    const directionClasses: Record<string, string> = {
        up: "translate-y-12",    // Trượt từ dưới lên
        down: "-translate-y-12", // Trượt từ trên xuống
        left: "-translate-x-12", // Trượt từ trái qua
        right: "translate-x-12", // Trượt từ phải qua
        none: ""                 // Chỉ mờ dần, không trượt
    };

    return (
        <div
            ref={ref}
            // transition-all duration-1000 ease-out: Hiệu ứng chạy mượt trong 1 giây
            className={`transition-all duration-1000 ease-out w-full
                ${isVisible
                    ? "opacity-100 translate-y-0 translate-x-0" // Trạng thái kết thúc: Rõ nét, đúng vị trí
                    : `opacity-0 ${directionClasses[direction]}` // Trạng thái ban đầu: Vô hình, bị lệch đi 1 chút
                }
            `}
            style={{ transitionDelay: `${delay}ms` }} // Cho phép chờ 1 chút trước khi chạy
        >
            {children}
        </div>
    );
}