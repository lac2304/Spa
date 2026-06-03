export const generateSlug = (str: String) => {
    if (!str) return '';

    return str
        .toLowerCase() // Chuyển thành chữ thường
        .normalize('NFD') // Tách dấu ra khỏi ký tự (ví dụ: ê = e + ^)
        .replace(/[\u0300-\u036f]/g, '') // Xóa hết các dấu vừa tách
        .replace(/[đĐ]/g, 'd') // Xử lý riêng chữ đ/Đ của tiếng Việt
        .replace(/([^0-9a-z-\s])/g, '') // Xóa các ký tự đặc biệt
        .replace(/(\s+)/g, '-') // Thay khoảng trắng bằng dấu gạch ngang
        .replace(/-+/g, '-') // Xóa các dấu gạch ngang liên tiếp
        .replace(/^-+|-+$/g, ''); // Xóa dấu gạch ngang ở đầu và cuối chuỗi
};