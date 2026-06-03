package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.CustomerRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.CustomerResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;

public interface CustomerService {
    CustomerResponse getCustomerProfile(String email);
    CustomerResponse updateCustomerProfile(String email, CustomerRequest request);

    PageResponse<CustomerResponse> getAllCustomers(int pageNo, int pageSize, String sortBy, String sortDir);
    CustomerResponse getCustomerById(Long id);
    CustomerResponse createCustomer(CustomerRequest request);
    CustomerResponse updateCustomer(Long id, CustomerRequest request);
    void toggleStatus(Long id); // Khóa/Mở khóa tài khoản khách hàng
}