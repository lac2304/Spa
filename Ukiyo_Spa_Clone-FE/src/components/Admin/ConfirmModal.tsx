import { FiAlertTriangle, FiTrash2 } from 'react-icons/fi';
import BaseModal from './BaseModal';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    isLoading?: boolean;
    confirmText?: string;
    type?: 'danger' | 'warning';
};

export default function ConfirmModal({
    isOpen, onClose, onConfirm, title, message,
    isLoading, confirmText = "Xác nhận xóa", type = 'danger'
}: Props) {

    const footer = (
        <>
            <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors"
            >
                Hủy bỏ
            </button>
            <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className={`px-6 py-2 rounded font-medium transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50 ${type === 'danger' ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-amber-500 hover:bg-amber-600 text-white'
                    }`}
            >
                {isLoading ? 'Đang xử lý...' : confirmText}
            </button>
        </>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={title} maxWidthClass="max-w-md" footer={footer}>
            <div className="flex items-start gap-4 p-2">
                <div className={`p-3 rounded-full shrink-0 ${type === 'danger' ? 'bg-rose-50 text-rose-500' : 'bg-amber-50 text-amber-500'}`}>
                    {type === 'danger' ? <FiTrash2 size={24} /> : <FiAlertTriangle size={24} />}
                </div>
                <div>
                    <p className="text-stone-600 text-sm leading-relaxed">
                        {message}
                    </p>
                    <p className="text-[11px] text-stone-400 mt-3 italic font-medium">
                        * Hành động này không thể hoàn tác sau khi xác nhận.
                    </p>
                </div>
            </div>
        </BaseModal>
    );
}