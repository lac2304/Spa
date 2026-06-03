package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.EmployeeRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.EmployeeResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;

public interface EmployeeService {
    PageResponse<EmployeeResponse> getAllEmployees(int pageNo, int pageSize, String sortBy, String sortDir);
    EmployeeResponse getEmployeeById(Long id);
    EmployeeResponse createEmployee(EmployeeRequest request);
    EmployeeResponse updateEmployee(Long id, EmployeeRequest request);
    void toggleStatus(Long id); // Bật/Tắt tài khoản thay vì xóa
}