import { useEffect } from 'react';
import type { ReactNode } from 'react'
import { FiX } from 'react-icons/fi';

type BaseModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode; // Phần thân chứa form nhập liệu
    footer?: ReactNode;  // Phần chứa các nút Hủy/Lưu ở đáy
    maxWidthClass?: string; // Mặc định max-w-2xl, có thể truyền max-w-5xl cho form bự
};

export default function BaseModal({
    isOpen,
    onClose,
    title,
    children,
    footer,
    maxWidthClass = 'max-w-2xl'
}: BaseModalProps) {

    // Khi mở Modal, khóa scroll của trang web ở phía sau
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4 text-left">
            <div className={`bg-white rounded-xl shadow-2xl w-full ${maxWidthClass} max-h-[90vh] flex flex-col overflow-hidden animate-fade-in`}>

                {/* HEADER */}
                <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center bg-stone-50 shrink-0">
                    <h2 className="text-xl font-serif text-stone-800 font-medium">
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-stone-400 hover:text-red-500 bg-white hover:bg-red-50 p-2 rounded-full transition-colors"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                {/* BODY (Khu vực chứa Input, tự động có thanh cuộn nếu form quá dài) */}
                <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar bg-white">
                    {children}
                </div>

                {/* FOOTER */}
                {footer && (
                    <div className="px-6 py-4 border-t border-stone-200 flex justify-end gap-3 bg-stone-50 shrink-0">
                        {footer}
                    </div>
                )}

            </div>
        </div>
    );
}