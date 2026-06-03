package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.PermissionResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.RoleResponse;
import com.UkiyoClone.UkiyoSpa.model.Permission;
import com.UkiyoClone.UkiyoSpa.model.Role;

import java.util.List;

public class RolePermissionMapper {

    public static PermissionResponse toPermissionResponse(Permission permission) {
        if (permission == null) return null;
        return new PermissionResponse(
                permission.getId(),
                permission.getName(),
                permission.getDescription()
        );
    }

    public static RoleResponse toRoleResponse(Role role) {
        if (role == null) return null;

        // Trích xuất danh sách Permission từ bảng nối RolePermission
        List<PermissionResponse> permissions = role.getRolePermissions().stream()
                .map(rp -> toPermissionResponse(rp.getPermission()))
                .toList();

        return new RoleResponse(
                role.getId(),
                role.getName(),
                role.getDescription(),
                permissions
        );
    }
}