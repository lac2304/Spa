import { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FiCheckSquare, FiSquare, FiAlertCircle } from 'react-icons/fi';
import { createAdminRole, updateAdminRole, fetchAdminPermissions } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import BaseModal from '../../../../components/Admin/BaseModal';

type RoleFormModalProps = { isOpen: boolean; onClose: () => void; editingRole?: any; };

const defaultFormState = { name: '', description: '', permissionIds: [] as number[] };

export default function RoleFormModal({ isOpen, onClose, editingRole }: RoleFormModalProps) {
    const toast = useToast();
    const queryClient = useQueryClient();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();
    const [formData, setFormData] = useState<any>(defaultFormState);

    const { data: allPermissions = [] } = useQuery({
        queryKey: ['adminPermissions'],
        queryFn: fetchAdminPermissions,
        enabled: isOpen,
    });

    const groupedPermissions = useMemo(() => {
        return allPermissions.reduce((acc: any, permission: any) => {
            const groupName = permission.name.split('_')[0];
            if (!acc[groupName]) acc[groupName] = [];
            acc[groupName].push(permission);
            return acc;
        }, {});
    }, [allPermissions]);

    useEffect(() => {
        if (isOpen) {
            if (editingRole) {
                const roleNameWithoutPrefix = editingRole.name.startsWith('ROLE_')
                    ? editingRole.name.substring(5)
                    : editingRole.name;
                setFormData({
                    name: roleNameWithoutPrefix,
                    description: editingRole.description,
                    permissionIds: editingRole.permissions?.map((p: any) => p.id) || [],
                });
            } else {
                setFormData(defaultFormState);
            }
            clearAllErrors();
        }
    }, [isOpen, editingRole, clearAllErrors]);

    const handleChange = (field: string, value: string) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
        clearError(field);
    };

    const handleTogglePermission = (permissionId: number) => {
        setFormData((prev: any) => ({
            ...prev,
            permissionIds: prev.permissionIds.includes(permissionId)
                ? prev.permissionIds.filter((id: number) => id !== permissionId)
                : [...prev.permissionIds, permissionId]
        }));
        clearError('permissionIds'); // Tự tắt báo đỏ khi user click chọn
    };

    const mutation = useMutation({
        mutationFn: (payload: any) => editingRole
            ? updateAdminRole({ id: editingRole.id, data: payload })
            : createAdminRole(payload),
        onSuccess: () => {
            toast.success(editingRole ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
            onClose();
        },
        onError: (err: any) => {
            const errorData = err?.response?.data;
            if (handleBackendErrors(errorData)) {
                toast.error('Vui lòng kiểm tra lại các trường báo đỏ!');
            } else if (errorData?.message) {
                toast.error(errorData.message);
            } else {
                toast.error('Lỗi hệ thống. Vui lòng thử lại sau!');
            }
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { ...formData, name: `ROLE_${formData.name}` };
        mutation.mutate(payload);
    };

    // ĐỊNH NGHĨA FOOTER TRUYỀN VÀO BASE MODAL
    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Hủy bỏ</button>
            <button type="submit" form="role-form" disabled={mutation.isPending} className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm">
                {mutation.isPending ? 'Đang lưu...' : 'Lưu Vai trò'}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={editingRole ? 'Cập nhật Vai trò' : 'Thêm mới Vai trò'}
            maxWidthClass="max-w-4xl" // Form này rộng hơn bình thường nên dùng max-w-4xl
            footer={modalFooter}
        >
            <form id="role-form" onSubmit={handleSubmit} className="flex flex-col gap-8">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mã Vai trò *</label>
                        <div className={`flex border rounded overflow-hidden transition-all ${errors.name ? 'border-red-500 focus-within:ring-2 focus-within:ring-red-200' : 'border-stone-300 focus-within:ring-2 focus-within:ring-[#8d6e63]'}`}>
                            <span className="px-4 py-2.5 bg-stone-100 text-stone-500 font-mono text-sm border-r border-stone-300 flex items-center select-none">ROLE_</span>
                            <input
                                id="name"
                                required
                                type="text"
                                placeholder="VD: MANAGER"
                                value={formData.name}
                                onChange={e => { const val = e.target.value.toUpperCase().replace(/\s+/g, ''); handleChange('name', val); }}
                                className="w-full px-4 py-2.5 outline-none font-mono text-sm text-stone-800"
                            />
                        </div>
                        {errors.name && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mô tả chi tiết *</label>
                        <input id="description" required type="text" placeholder="VD: Quản lý chi nhánh" value={formData.description} onChange={e => handleChange('description', e.target.value)} className={`w-full px-4 py-2.5 border rounded outline-none transition-all ${errors.description ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-300 focus:ring-2 focus:ring-[#8d6e63]'}`} />
                        {errors.description && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.description}</p>}
                    </div>
                </div>

                {/* KHU VỰC CHỌN QUYỀN HẠN */}
                <div>
                    <div className="flex justify-between items-end border-b border-stone-200 pb-2 mb-4">
                        <label className={`block text-xs font-bold uppercase tracking-widest ${errors.permissionIds ? 'text-red-500' : 'text-stone-800'}`}>
                            Phân quyền hệ thống
                        </label>
                        <span className="text-[11px] font-bold text-[#8d6e63] bg-[#8d6e63]/10 px-3 py-1 rounded-full uppercase tracking-wider">
                            Đã chọn: {formData.permissionIds.length} quyền
                        </span>
                    </div>

                    {errors.permissionIds && <p className="text-[11px] text-red-500 mb-3 flex items-center gap-1"><FiAlertCircle /> {errors.permissionIds}</p>}

                    {/* Dùng id thay vì name để hook useFormErrors tự focus */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="permissionIds">
                        {Object.entries(groupedPermissions).map(([group, perms]: [string, any]) => (
                            <div key={group} className={`bg-white rounded-lg border shadow-sm overflow-hidden flex flex-col transition-colors ${errors.permissionIds ? 'border-red-300' : 'border-stone-200 hover:border-stone-300'}`}>
                                <h3 className={`font-bold text-white px-4 py-3 uppercase text-[11px] tracking-wider flex justify-between items-center ${errors.permissionIds ? 'bg-red-400' : 'bg-[#8d6e63]'}`}>
                                    <span>Nhóm {group}</span>
                                    <span className="bg-white/20 text-white px-2 py-0.5 rounded-full text-[10px]">{perms.length}</span>
                                </h3>
                                <div className="flex flex-col gap-3 p-4 bg-stone-50 flex-1">
                                    {perms.map((p: any) => (
                                        <div key={p.id} onClick={() => handleTogglePermission(p.id)} className="flex items-start gap-2.5 cursor-pointer group">
                                            <div className={`mt-0.5 ${errors.permissionIds ? 'text-red-400' : 'text-[#8d6e63]'}`}>
                                                {formData.permissionIds.includes(p.id) ? <FiCheckSquare size={18} /> : <FiSquare size={18} className="text-stone-400 group-hover:text-stone-600 transition-colors" />}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className={`text-sm font-bold transition-colors ${formData.permissionIds.includes(p.id) ? 'text-stone-900' : 'text-stone-500'}`}>{p.description}</span>
                                                <span className="text-[10px] text-stone-400 font-mono mt-0.5">{p.name}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </form>
        </BaseModal>
    );
}