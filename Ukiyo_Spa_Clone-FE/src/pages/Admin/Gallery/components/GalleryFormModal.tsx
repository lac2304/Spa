import { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiTrash2, FiUpload, FiImage, FiInfo, FiSave } from 'react-icons/fi';
import { addServiceGalleryImages, deleteServiceGalleryImage, updateServiceGalleryImage } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import BaseModal from '../../../../components/Admin/BaseModal';
import ConfirmModal from '../../../../components/Admin/ConfirmModal'; // TÍCH HỢP BẢNG CONFIRM CỦA BẠN
import type { Service, ServiceGallery } from '../../../../types';
import noImageFallback from '../../../../assets/images/no-image.svg';

type Props = { isOpen: boolean; onClose: () => void; service: Service | null; };

// Mở rộng Type để quản lý những ảnh vừa mới upload (chưa lưu)
type GalleryItemState = ServiceGallery & { isNew?: boolean; tempId?: number };

export default function GalleryFormModal({ isOpen, onClose, service }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [gallery, setGallery] = useState<GalleryItemState[]>([]);

    // State quản lý Confirm Modal
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<GalleryItemState | null>(null);

    useEffect(() => {
        if (isOpen && service) {
            // Sắp xếp lại danh sách ảnh theo orderIndex cho đẹp mắt
            const sortedGallery = [...(service.gallery || [])].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
            setGallery(sortedGallery);
        } else {
            setGallery([]);
        }
    }, [isOpen, service]);

    // Xử lý khi chọn file từ máy tính
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        files.forEach(file => {
            if (file.size > 2 * 1024 * 1024) {
                toast.error(`Ảnh ${file.name} vượt quá 2MB!`);
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setGallery(prev => [...prev, {
                    tempId: Date.now() + Math.random(),
                    imageUrl: reader.result as string, // Base64
                    altText: '',
                    orderIndex: prev.length + 1,
                    isNew: true // Đánh dấu là ảnh mới để gửi lúc submit form
                }]);
            };
            reader.readAsDataURL(file);
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // API XÓA ẢNH TRỰC TIẾP
    const deleteMutation = useMutation({
        mutationFn: deleteServiceGalleryImage,
        onSuccess: () => {
            toast.success('Đã xóa ảnh khỏi máy chủ!');
            queryClient.invalidateQueries({ queryKey: ['adminServices'] });
        },
        onError: () => toast.error('Xóa ảnh thất bại. Vui lòng thử lại!')
    });

    // Mở Modal Confirm thay vì window.confirm
    const handleDelete = (item: GalleryItemState) => {
        if (item.isNew) {
            setGallery(prev => prev.filter(g => g.tempId !== item.tempId));
        } else {
            setItemToDelete(item);
            setIsConfirmOpen(true);
        }
    };

    // Hàm gọi khi User ấn "Xác nhận xóa" trên ConfirmModal
    const confirmDelete = () => {
        if (itemToDelete && itemToDelete.id) {
            deleteMutation.mutate(itemToDelete.id, {
                onSuccess: () => {
                    setGallery(prev => prev.filter(g => g.id !== itemToDelete.id));
                    setIsConfirmOpen(false);
                    setItemToDelete(null);
                },
                onError: () => {
                    setIsConfirmOpen(false);
                    setItemToDelete(null);
                }
            });
        }
    };

    // API SỬA THÔNG TIN ẢNH TRỰC TIẾP
    const editMutation = useMutation({
        mutationFn: ({ id, data }: { id: number, data: { altText: string, orderIndex: number } }) => updateServiceGalleryImage(id, data),
        onSuccess: () => {
            toast.success('Đã cập nhật thông tin ảnh thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminServices'] });
        },
        onError: () => toast.error('Cập nhật thất bại. Vui lòng thử lại!')
    });

    const handleEditImageInfo = (item: GalleryItemState) => {
        if (!item.isNew && item.id) {
            editMutation.mutate({
                id: item.id,
                data: {
                    altText: item.altText || '',
                    orderIndex: Number(item.orderIndex || 0)
                }
            });
        }
    };

    // Hàm cập nhật State khi đang gõ chữ
    const updateItem = (identifier: number, isNew: boolean | undefined, field: keyof GalleryItemState, value: any) => {
        setGallery(prev => prev.map(g => {
            if (isNew && g.tempId === identifier) return { ...g, [field]: value };
            if (!isNew && g.id === identifier) return { ...g, [field]: value };
            return g;
        }));
    };

    // API LƯU TẤT CẢ ẢNH MỚI
    const addMutation = useMutation({
        mutationFn: (newItems: any[]) => addServiceGalleryImages(service!.id, newItems),
        onSuccess: () => {
            toast.success('Đã lưu các ảnh mới thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminServices'] });
            onClose();
        },
        onError: () => toast.error('Có lỗi xảy ra khi lưu ảnh. Vui lòng thử lại!')
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Chỉ bóc những tấm ảnh có cờ isNew=true để gửi API tạo mới
        const newItems = gallery.filter(g => g.isNew).map(g => ({
            imageUrl: g.imageUrl,
            altText: g.altText,
            orderIndex: Number(g.orderIndex)
        }));

        if (newItems.length === 0) {
            toast.error('Chưa có ảnh mới nào được thêm vào!');
            return;
        }

        addMutation.mutate(newItems);
    };

    const newItemsCount = gallery.filter(g => g.isNew).length;

    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Đóng</button>
            <button
                type="submit"
                form="gallery-form"
                disabled={addMutation.isPending || newItemsCount === 0}
                className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm"
            >
                {addMutation.isPending ? 'Đang lưu...' : `Lưu ${newItemsCount} ảnh mới`}
            </button>
        </>
    );

    return (
        <>
            <BaseModal
                isOpen={isOpen}
                onClose={onClose}
                title={`Bộ sưu tập: ${service?.name || ''}`}
                maxWidthClass="max-w-4xl"
                footer={modalFooter}
            >
                <form id="gallery-form" onSubmit={handleSubmit} className="flex flex-col md:flex-row items-start gap-8 text-left">

                    {/* Mảng Trái (40%): Ảnh Hero cố định không cho sửa */}
                    <div className="w-full md:w-[40%] flex flex-col gap-4 border-r border-stone-100 pr-6">
                        <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest">Ảnh đại diện dịch vụ</label>
                        <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-stone-200 bg-stone-50 shadow-sm">
                            <img src={service?.imageUrl || noImageFallback} alt="Service" className="w-full h-full object-contain" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-bold text-stone-800 text-base leading-tight">{service?.name}</h3>
                            <p className="text-xs text-stone-500 line-clamp-3 leading-relaxed mt-2">{service?.description}</p>
                        </div>

                        <div className="mt-2 p-3 bg-amber-50 text-amber-700 text-[11px] rounded border border-amber-200/60 font-medium flex gap-2 items-start leading-relaxed">
                            <FiInfo size={14} className="shrink-0 mt-0.5" />
                            <span>Ảnh hiển thị bên trái là ảnh bìa chính. Với ảnh Gallery bên phải, bạn có thể gõ để sửa thông tin, sau đó nhấn biểu tượng "Lưu (màu xanh)" để cập nhật.</span>
                        </div>
                    </div>

                    {/* Mảng Phải (60%): Quản lý Gallery */}
                    <div className="w-full md:w-[60%] flex flex-col min-h-0 pl-2">

                        <div className="flex justify-between items-center border-b border-stone-200 pb-3 mb-4 shrink-0">
                            <label className="block text-xs font-bold text-stone-800 uppercase tracking-widest">
                                Danh sách Ảnh <span className="text-stone-400 font-normal normal-case">({gallery.length} ảnh)</span>
                            </label>

                            <input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleFileChange} className="hidden" />

                            <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[10px] flex items-center gap-1.5 bg-[#2c3329] text-white px-3 py-1.5 rounded transition-colors hover:bg-black shadow-sm font-bold uppercase tracking-wide">
                                <FiUpload size={12} /> Tải ảnh lên
                            </button>
                        </div>

                        <div className="overflow-y-auto max-h-[350px] pr-2 space-y-3 custom-scrollbar [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-stone-300 [&::-webkit-scrollbar-thumb]:rounded-full">
                            {gallery.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 text-stone-400 border-2 border-dashed border-stone-200 rounded-lg bg-stone-50/50">
                                    <FiImage size={32} className="mb-2 opacity-50" />
                                    <p className="text-sm font-medium">Chưa có ảnh nào trong bộ sưu tập</p>
                                </div>
                            ) : (
                                gallery.map((item) => (
                                    <div key={item.id || item.tempId} className={`flex gap-3 items-center p-3 rounded-lg border shadow-sm transition-all ${item.isNew ? 'bg-blue-50/30 border-blue-200' : 'bg-white border-stone-200'}`}>
                                        {/* Thumbnail */}
                                        <div className="w-16 h-16 shrink-0 rounded bg-stone-50 border border-stone-200 overflow-hidden relative">
                                            <img src={item.imageUrl} alt="thumb" className="w-full h-full object-cover" />
                                            {item.isNew && <div className="absolute top-0 right-0 bg-blue-500 text-white text-[8px] font-bold px-1 rounded-bl">NEW</div>}
                                        </div>

                                        {/* Inputs đã mở khóa cho mọi loại ảnh */}
                                        <div className="flex-1 flex flex-col gap-2">
                                            <input
                                                type="text"
                                                placeholder="Nhập mô tả ảnh (Alt Text)..."
                                                value={item.altText || ''}
                                                onChange={e => updateItem(item.tempId || item.id!, item.isNew, 'altText', e.target.value)}
                                                className="w-full px-2.5 py-1.5 text-xs border rounded outline-none bg-white border-stone-300 focus:border-[#8d6e63]"
                                            />
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-stone-400 uppercase">Thứ tự:</span>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={item.orderIndex || 0}
                                                    onChange={e => updateItem(item.tempId || item.id!, item.isNew, 'orderIndex', Number(e.target.value))}
                                                    className="w-16 px-2 py-1 text-xs border rounded outline-none text-center bg-white border-stone-300 focus:border-[#8d6e63]"
                                                />
                                            </div>
                                        </div>

                                        {/* Các nút hành động */}
                                        <div className="flex flex-col gap-1 shrink-0 h-fit">
                                            {/* Nút Sửa: Chỉ hiện với ảnh cũ */}
                                            {!item.isNew && (
                                                <button type="button" onClick={() => handleEditImageInfo(item)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded transition-colors" title="Lưu thay đổi thông tin ảnh">
                                                    <FiSave size={16} />
                                                </button>
                                            )}
                                            {/* Nút Xóa: Hiện với tất cả */}
                                            <button type="button" onClick={() => handleDelete(item)} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded transition-colors" title="Xóa ảnh này">
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                </form>
            </BaseModal>

            {/* MODAL XÁC NHẬN XÓA TÍCH HỢP COMPONENT CÓ SẴN CỦA BẠN */}
            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => {
                    setIsConfirmOpen(false);
                    setItemToDelete(null);
                }}
                onConfirm={confirmDelete}
                title="Xác nhận xóa ảnh"
                message="Bạn có chắc chắn muốn xóa ảnh này khỏi bộ sưu tập? Hành động này sẽ xóa dữ liệu trên hệ thống và không thể hoàn tác!"
                isLoading={deleteMutation.isPending}
            />
        </>
    );
}