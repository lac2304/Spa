import { useState, useCallback } from 'react';

export function useFormErrors() {
    // State chứa danh sách lỗi
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Hàm tự động xóa lỗi của 1 trường khi người dùng bắt đầu gõ lại
    const clearError = useCallback((field: string) => {
        setErrors(prev => {
            if (!prev[field]) return prev;
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
    }, []);

    // Hàm xóa toàn bộ lỗi (dùng khi đóng Form hoặc mở Form mới)
    const clearAllErrors = useCallback(() => setErrors({}), []);

    // Hàm nòng cốt: Nhận lỗi từ Backend và TỰ ĐỘNG FOCUS bằng JS thuần
    const handleBackendErrors = useCallback((errorData: any): boolean => {
        // Kiểm tra xem backend có trả về object lỗi từng field không
        if (errorData && typeof errorData === 'object' && !errorData.message) {
            setErrors(errorData);

            // Lấy ra tên của trường đầu tiên bị lỗi (VD: "phone")
            const firstErrorField = Object.keys(errorData)[0];

            if (firstErrorField) {
                // Dùng setTimeout nhỏ để đợi React render viền đỏ xong mới focus
                setTimeout(() => {
                    // Tìm phần tử HTML có thuộc tính name="..." tương ứng
                    const element = document.querySelector(`[name="${firstErrorField}"], [id="${firstErrorField}"]`) as HTMLElement;
                    if (element) {
                        element.focus(); // Nháy chuột vào ô
                        // Cuộn màn hình đến ô đó nếu form quá dài
                        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }, 50);
            }
            return true; // Trả về true báo hiệu: "Đã bắt được lỗi form"
        }
        return false; // Trả về false báo hiệu: "Đây là lỗi chung (message)"
    }, []);

    return { errors, clearError, clearAllErrors, handleBackendErrors };
}