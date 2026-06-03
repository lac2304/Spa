package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.RoleRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PermissionResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.RoleResponse;

import java.util.List;

public interface RoleService {
    List<PermissionResponse> getAllPermissions(); // Cho Frontend lấy list checkbox
    PageResponse<RoleResponse> getAllRoles(int pageNo, int pageSize, String sortBy, String sortDir);
    RoleResponse getRoleById(Long id);
    RoleResponse createRole(RoleRequest request);
    RoleResponse updateRole(Long id, RoleRequest request);
    void deleteRole(Long id);
}