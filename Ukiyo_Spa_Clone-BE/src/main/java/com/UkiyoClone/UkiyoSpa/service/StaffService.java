package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.AssignServicesRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.StaffRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.StaffResponse;

public interface StaffService {
    PageResponse<StaffResponse> getAllStaffs(int pageNo, int pageSize, String sortBy, String sortDir);
    StaffResponse getStaffById(Long id);
    StaffResponse createStaff(StaffRequest request);
    StaffResponse updateStaff(Long id, StaffRequest request);
    void assignServicesToStaff(Long staffId, AssignServicesRequest request);
    void toggleStatus(Long id);
}