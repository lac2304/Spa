import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FiCheckSquare, FiSquare, FiAlertCircle } from 'react-icons/fi';
import { createAdminEmployee, updateAdminEmployee, fetchAdminRoles } from '../../../../services/adminApi';
import { useToast } from '../../../../contexts/ToastContext';
import { useFormErrors } from '../../../../hooks/useFormErrors';
import BaseModal from '../../../../components/Admin/BaseModal'; // Tích hợp Khung dùng chung

type Props = { isOpen: boolean; onClose: () => void; editingEmployee?: any; };

const defaultFormState = { username: '', fullName: '', password: '', roles: [] as string[], isActive: true };

export default function EmployeeFormModal({ isOpen, onClose, editingEmployee }: Props) {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { errors, clearError, clearAllErrors, handleBackendErrors } = useFormErrors();
    const [formData, setFormData] = useState<any>(defaultFormState);

    const { data: rolesData } = useQuery({
        queryKey: ['adminRoles', 0, 100],
        queryFn: () => fetchAdminRoles(0, 100),
        enabled: isOpen,
    });
    const availableRoles = rolesData?.content || [];

    useEffect(() => {
        if (isOpen) {
            if (editingEmployee) {
                setFormData({
                    username: editingEmployee.username,
                    fullName: editingEmployee.fullName,
                    password: '',
                    roles: editingEmployee.roles || [],
                    isActive: editingEmployee.isActive,
                });
            } else {
                setFormData(defaultFormState);
            }
            clearAllErrors();
        }
    }, [isOpen, editingEmployee, clearAllErrors]);

    const handleChange = (field: string, value: string) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
        clearError(field);
    };

    const handleToggleRole = (roleName: string) => {
        setFormData((prev: any) => ({
            ...prev,
            roles: prev.roles.includes(roleName) ? prev.roles.filter((r: string) => r !== roleName) : [...prev.roles, roleName]
        }));
        clearError('roleIds');
    };

    const mutation = useMutation({
        mutationFn: (payload: any) => editingEmployee ? updateAdminEmployee({ id: editingEmployee.id, data: payload }) : createAdminEmployee(payload),
        onSuccess: () => {
            toast.success(editingEmployee ? 'Cập nhật tài khoản thành công!' : 'Tạo tài khoản thành công!');
            queryClient.invalidateQueries({ queryKey: ['adminEmployees'] });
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
        const selectedRoleIds = availableRoles.filter((r: any) => formData.roles.includes(r.name)).map((r: any) => r.id);
        const payload = { ...formData, roleIds: selectedRoleIds };
        if (editingEmployee && !payload.password) delete payload.password;
        mutation.mutate(payload);
    };

    // ĐỊNH NGHĨA FOOTER ĐỂ TRUYỀN VÀO BASE MODAL
    const modalFooter = (
        <>
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded font-medium transition-colors">Hủy bỏ</button>
            <button type="submit" form="employee-form" disabled={mutation.isPending} className="px-8 py-2.5 bg-[#8d6e63] hover:bg-[#795d54] text-white rounded font-medium transition-colors disabled:opacity-50 shadow-sm">
                {mutation.isPending ? 'Đang lưu...' : 'Lưu Tài khoản'}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={editingEmployee ? 'Cập nhật Tài khoản' : 'Tạo Tài khoản mới'}
            maxWidthClass="max-w-3xl"
            footer={modalFooter}
        >
            <form id="employee-form" onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Tên đăng nhập *</label>
                        <input name="username" required disabled={!!editingEmployee} type="text" value={formData.username} onChange={e => handleChange('username', e.target.value.trim())} className={`w-full px-4 py-2 border rounded outline-none transition-all ${errors.username ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63] disabled:bg-stone-100 disabled:text-stone-400'}`} placeholder="admin_ukiyo" />
                        {errors.username && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.username}</p>}
                        {editingEmployee && !errors.username && <span className="text-[10px] italic text-rose-500 mt-1">Không thể thay đổi tên đăng nhập</span>}
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Họ và tên *</label>
                        <input name="fullName" required type="text" value={formData.fullName} onChange={e => handleChange('fullName', e.target.value)} className={`w-full px-4 py-2 border rounded outline-none transition-all ${errors.fullName ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} placeholder="Nguyễn Văn A" />
                        {errors.fullName && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.fullName}</p>}
                    </div>
                </div>

                <div>
                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">Mật khẩu {editingEmployee ? '(Bỏ trống nếu không đổi)' : '*'}</label>
                    <input name="password" required={!editingEmployee} type="password" placeholder="••••••••" value={formData.password} onChange={e => handleChange('password', e.target.value)} className={`w-full px-4 py-2 border rounded outline-none transition-all ${errors.password ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-stone-200 focus:ring-2 focus:ring-[#8d6e63]'}`} />
                    {errors.password && <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1"><FiAlertCircle /> {errors.password}</p>}
                </div>

                <div className="bg-stone-50 p-5 rounded-lg border border-stone-200">
                    <label className="block text-xs font-bold text-stone-800 uppercase tracking-widest mb-3 border-b border-stone-200 pb-2">Thiết lập Phân quyền</label>
                    {errors.roleIds && <p className="text-[11px] text-red-500 mb-3 flex items-center gap-1"><FiAlertCircle /> {errors.roleIds}</p>}

                    {availableRoles.length === 0 ? (
                        <p className="text-sm text-stone-500 italic">Chưa có vai trò nào trong hệ thống.</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="roleIds">
                            {availableRoles.map((role: any) => (
                                <div key={role.id} onClick={() => handleToggleRole(role.name)} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors shadow-sm ${formData.roles.includes(role.name) ? 'border-[#8d6e63] bg-[#8d6e63] text-white' : (errors.roleIds ? 'border-red-300 bg-red-50 hover:border-red-400' : 'border-stone-200 bg-white hover:border-[#8d6e63]/50')}`}>
                                    <div>{formData.roles.includes(role.name) ? <FiCheckSquare size={18} /> : <FiSquare size={18} className="text-stone-400" />}</div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold tracking-wide">{role.name.replace('ROLE_', '')}</span>
                                        <span className={`text-[10px] line-clamp-1 ${formData.roles.includes(role.name) ? 'text-stone-200' : 'text-stone-500'}`}>{role.description}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <label className="flex items-center gap-3 cursor-pointer bg-white px-4 py-3 rounded-lg border border-stone-200 hover:bg-stone-50 transition-colors w-max shadow-sm">
                        <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} className="w-4 h-4 rounded text-[#8d6e63] focus:ring-[#8d6e63]" />
                        <span className="text-stone-800 font-bold text-sm">Tài khoản được phép hoạt động</span>
                    </label>
                </div>
            </form>
        </BaseModal>
    );
}