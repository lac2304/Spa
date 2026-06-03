import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { FiCheckCircle, FiXCircle, FiAlertTriangle, FiInfo, FiX } from 'react-icons/fi';

// Định nghĩa các kiểu Toast
export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    success: (message: string) => void;
    error: (message: string) => void;
    warning: (message: string) => void;
    info: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

// Hook để gọi Toast ở bất kỳ đâu
export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast phải được bọc trong ToastProvider');
    return context;
};

// Component Provider
export const ToastProvider = ({ children }: { children: ReactNode }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((message: string, type: ToastType) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        // Tự động xóa sau 2 giây (2000ms)
        setTimeout(() => {
            setToasts((prev) => prev.filter((toast) => toast.id !== id));
        }, 2000);
    }, []);

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    };

    const contextValue = {
        success: (msg: string) => addToast(msg, 'success'),
        error: (msg: string) => addToast(msg, 'error'),
        warning: (msg: string) => addToast(msg, 'warning'),
        info: (msg: string) => addToast(msg, 'info'),
    };

    return (
        <ToastContext.Provider value={contextValue}>
            {children}

            {/* KHU VỰC HIỂN THỊ TOAST */}
            <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

// Giao diện của từng ô Toast
const ToastItem = ({ toast, onRemove }: { toast: Toast; onRemove: () => void }) => {
    // Cấu hình Icon cho từng loại
    const icons = {
        success: <FiCheckCircle className="text-emerald-500" size={22} />,
        error: <FiXCircle className="text-rose-500" size={22} />,
        warning: <FiAlertTriangle className="text-amber-500" size={22} />,
        info: <FiInfo className="text-blue-500" size={22} />,
    };

    // Cấu hình viền màu cho từng loại
    const styles = {
        success: 'border-emerald-500',
        error: 'border-rose-500',
        warning: 'border-amber-500',
        info: 'border-blue-500',
    };

    return (
        <div className={`flex items-start gap-3 px-4 py-3 min-w-[280px] max-w-sm bg-white border-l-4 shadow-xl rounded-md pointer-events-auto animate-slide-in-right ${styles[toast.type]}`}>
            <div className="mt-0.5 shrink-0">
                {icons[toast.type]}
            </div>
            <p className="flex-1 text-sm font-medium text-stone-700 leading-relaxed">
                {toast.message}
            </p>
            <button
                onClick={onRemove}
                className="text-stone-400 hover:text-stone-600 transition-colors shrink-0 p-1 -mr-1"
            >
                <FiX size={16} />
            </button>
        </div>
    );
};