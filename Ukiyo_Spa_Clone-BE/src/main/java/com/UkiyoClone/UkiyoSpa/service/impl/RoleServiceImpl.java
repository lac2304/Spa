package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.RoleRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PermissionResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.RoleResponse;
import com.UkiyoClone.UkiyoSpa.exception.DuplicateResourceException;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.RolePermissionMapper;
import com.UkiyoClone.UkiyoSpa.model.Permission;
import com.UkiyoClone.UkiyoSpa.model.Role;
import com.UkiyoClone.UkiyoSpa.model.RolePermission;
import com.UkiyoClone.UkiyoSpa.repository.PermissionRepository;
import com.UkiyoClone.UkiyoSpa.repository.RoleRepository;
import com.UkiyoClone.UkiyoSpa.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getAllPermissions() {
        return permissionRepository.findAll().stream()
                .map(RolePermissionMapper::toPermissionResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<RoleResponse> getAllRoles(int pageNo, int pageSize, String sortBy, String sortDir) {
        // Thiết lập sắp xếp
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        // Tạo đối tượng Pageable
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);
        // Gọi repository lấy dữ liệu phân trang
        Page<Role> roles = roleRepository.findAll(pageable);
        // Map nội dung sang DTO
        List<RoleResponse> content = roles.getContent().stream()
                .map(RolePermissionMapper::toRoleResponse)
                .toList();
        // Trả về đối tượng PageResponse dùng chung
        return new PageResponse<>(
                content,
                roles.getNumber(),
                roles.getSize(),
                roles.getTotalElements(),
                roles.getTotalPages(),
                roles.isLast()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public RoleResponse getRoleById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Vai trò này!"));
        return RolePermissionMapper.toRoleResponse(role);
    }

    @Override
    @Transactional
    public RoleResponse createRole(RoleRequest request) {
        // Chuẩn hóa tên Role
        String roleName = request.name().toUpperCase();
        if (!roleName.startsWith("ROLE_")) {
            roleName = "ROLE_" + roleName;
        }

        if (roleRepository.findByName(roleName).isPresent()) {
            throw new DuplicateResourceException("Tên Vai trò này đã tồn tại!");
        }

        Role role = new Role();
        role.setName(roleName);
        role.setDescription(request.description());

        // Gắn danh sách quyền
        assignPermissionsToRole(role, request.permissionIds());

        return RolePermissionMapper.toRoleResponse(roleRepository.save(role));
    }

    @Override
    @Transactional
    public RoleResponse updateRole(Long id, RoleRequest request) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Vai trò này!"));

        // Cấm sửa tên của ROLE_ADMIN (Bảo vệ hệ thống)
        if (role.getName().equals("ROLE_ADMIN") && !request.name().equals("ROLE_ADMIN")) {
            throw new IllegalArgumentException("Không được phép đổi tên của Quản trị viên tối cao!");
        }

        String roleName = request.name().toUpperCase();
        if (!roleName.startsWith("ROLE_")) {
            roleName = "ROLE_" + roleName;
        }

        // Kiểm tra trùng tên nếu đổi tên mới
        if (!role.getName().equals(roleName) && roleRepository.findByName(roleName).isPresent()) {
            throw new DuplicateResourceException("Tên Vai trò này đã tồn tại!");
        }

        role.setName(roleName);
        role.setDescription(request.description());

        List<Long> requestedIds = request.permissionIds() != null ? request.permissionIds() : new java.util.ArrayList<>();

        // Xóa những quyền hiện tại nhưng KHÔNG CÓ trong danh sách mới (Bị bỏ tick)
        role.getRolePermissions().removeIf(rp -> !requestedIds.contains(rp.getPermission().getId()));

        // Lấy danh sách ID của các quyền đang giữ lại
        java.util.Set<Long> existingIds = role.getRolePermissions().stream()
                .map(rp -> rp.getPermission().getId())
                .collect(java.util.stream.Collectors.toSet());

        // Lọc ra những quyền mới (Có trong list mới nhưng chưa có trong DB) và thêm vào
        requestedIds.stream()
                .filter(permissionId -> !existingIds.contains(permissionId))
                .forEach(permissionId -> {
                    Permission permission = permissionRepository.findById(permissionId)
                            .orElseThrow(() -> new ResourceNotFoundException("Quyền với ID " + permissionId + " không tồn tại"));

                    RolePermission newRolePermission = new RolePermission();
                    newRolePermission.setRole(role);
                    newRolePermission.setPermission(permission);

                    role.getRolePermissions().add(newRolePermission);
                });

        return RolePermissionMapper.toRoleResponse(roleRepository.save(role));
    }

    @Override
    @Transactional
    public void deleteRole(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Vai trò này!"));

        // Cấm xóa ROLE_ADMIN
        if (role.getName().equals("ROLE_ADMIN")) {
            throw new IllegalArgumentException("Không được phép xóa Quản trị viên tối cao!");
        }

        // Kiểm tra xem có nhân viên nào đang giữ Role này không
        if (!role.getEmployeeRoles().isEmpty()) {
            throw new IllegalArgumentException("Không thể xóa! Đang có nhân viên được gán Vai trò này.");
        }

        // Thực hiện Xóa cứng (Hard Delete) vì bảng Role không có isActive
        roleRepository.delete(role);
    }

    // Hàm phụ trợ đóng gói logic gán quyền
    private void assignPermissionsToRole(Role role, List<Long> permissionIds) {
        if (permissionIds != null && !permissionIds.isEmpty()) {
            permissionIds.forEach(permissionId -> {
                Permission permission = permissionRepository.findById(permissionId)
                        .orElseThrow(() -> new ResourceNotFoundException("Quyền với ID " + permissionId + " không tồn tại"));

                RolePermission rolePermission = new RolePermission();
                rolePermission.setRole(role);
                rolePermission.setPermission(permission);

                role.getRolePermissions().add(rolePermission);
            });
        }
    }
}